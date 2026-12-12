import assert from "node:assert/strict";
import { test } from "node:test";
import { EARN_APY, SHARE_UNITS } from "../src/features/earn/earn.constants";
import {
  applyEarnOrder,
  earnBalance,
  emptyLedger,
  readEarnLedger,
} from "../src/features/earn/model/earn-ledger";
import { earnAmountUnits } from "../src/features/earn/model/earn-schema";

test("bounds deposits and returns principal plus compounded rewards when withdrawing the full position", () => {
  const day = 24 * 60 * 60 * 1000;
  const holding = SHARE_UNITS;
  const order = {
    id: "save",
    symbol: "AAPL",
    mode: "save" as const,
    autoInvest: true,
    units: holding,
  };
  const ledger = applyEarnOrder(emptyLedger, order, holding, day);
  assert.ok(ledger);
  assert.equal(applyEarnOrder(ledger, { ...order, id: "over-balance" }, holding, day), null);
  assert.equal(earnBalance(ledger, "AAPL", holding, day).available, 0);

  const nextYear = 366 * day;
  const balance = earnBalance(ledger, "AAPL", holding, nextYear);
  assert.ok(balance.deposited > holding * (1 + EARN_APY / 100));
  const withdrawn = applyEarnOrder(
    ledger,
    { ...order, id: "withdraw", mode: "withdraw", units: balance.deposited },
    holding,
    nextYear,
  );
  assert.ok(withdrawn);
  const final = earnBalance(withdrawn, "AAPL", holding, nextYear);
  assert.equal(final.deposited, 0);
  assert.equal(final.available, balance.deposited);
});

test("accepts decimal commas and rejects invalid or unsafe share amounts", () => {
  assert.equal(earnAmountUnits("0,0001"), 10_000);
  assert.equal(earnAmountUnits("0.12345678"), 12_345_678);
  assert.equal(earnAmountUnits("0,123456789"), 0);
  assert.equal(earnAmountUnits("99999999"), 0);
});

test("records save and withdrawal in the same ledger and preserves older positions", () => {
  const legacy = readEarnLedger(
    JSON.stringify({
      autoInvest: false,
      positions: { AAPL: { principal: 20_000, accrued: 0, released: 0, since: 100 } },
    }),
  );
  const save = {
    id: "save",
    mode: "save" as const,
    symbol: "AAPL",
    units: 10_000,
    autoInvest: false,
  };
  const withdraw = { ...save, id: "withdraw", mode: "withdraw" as const, units: 30_000 };
  const saved = applyEarnOrder(legacy, save, SHARE_UNITS, 200);
  assert.ok(saved);
  const withdrawn = applyEarnOrder(saved, withdraw, SHARE_UNITS, 300);
  assert.ok(withdrawn);
  const restored = readEarnLedger(JSON.stringify(withdrawn));
  assert.deepEqual(restored.history, [
    { id: "withdraw", mode: "withdraw", symbol: "AAPL", units: 30_000, timestamp: 300 },
    { id: "save", mode: "save", symbol: "AAPL", units: 10_000, timestamp: 200 },
  ]);
  assert.equal(restored.positions.AAPL.principal, 0);
  assert.equal(applyEarnOrder(restored, withdraw, SHARE_UNITS, 350), restored);
});
