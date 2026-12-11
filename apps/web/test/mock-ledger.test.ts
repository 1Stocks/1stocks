import assert from "node:assert/strict";
import { test } from "node:test";
import {
  applyLedgerCommand,
  burn,
  ledgerStatus,
  mint,
  MIN_BUY_ATOMIC,
  seedLedger,
  type LedgerCommand,
} from "../src/server/mock-trading/ledger";
import { CookieStore, MemoryStore } from "../src/server/mock-trading/ledger-store";

const now = Date.parse("2026-12-11T15:00:00Z");
const buy = {
  id: "test-order",
  type: "buy",
  token: "AAPLB",
  amountAtomic: 100_000_000,
  tokenAtomic: 16_000_000,
  shares: 0.16,
  feeAtomic: 300_000,
  expiresAt: now + 30_000,
} satisfies LedgerCommand;

test("the ledger conserves debit, quantity, cost and retries the same order once", () => {
  const seed = seedLedger();
  assert.equal(seed.balanceAtomic, 588_900_000);
  const result = applyLedgerCommand(seed, buy, now);
  assert.ok(result.ok);
  assert.equal(seed.balanceAtomic - result.ledger.balanceAtomic, buy.amountAtomic);
  assert.deepEqual(result.ledger.positions.AAPLB, {
    tokenAtomic: buy.tokenAtomic,
    costAtomic: buy.amountAtomic,
  });
  assert.deepEqual(applyLedgerCommand(result.ledger, buy, now + 1_000), result);
  assert.equal(ledgerStatus(result.entry, now + 2_599), "pending");
  assert.equal(ledgerStatus(result.entry, now + 2_600), "filled");
});

test("rejects a stale quote, low notional and overdraft without changing the ledger", () => {
  const seed = seedLedger();
  assert.deepEqual(applyLedgerCommand(seed, buy, buy.expiresAt), {
    ok: false,
    code: "QUOTE_EXPIRED",
  });
  assert.deepEqual(applyLedgerCommand(seed, { ...buy, amountAtomic: MIN_BUY_ATOMIC - 1 }, now), {
    ok: false,
    code: "INVALID_AMOUNT",
  });
  assert.deepEqual(
    applyLedgerCommand(seed, { ...buy, amountAtomic: seed.balanceAtomic + 1 }, now),
    { ok: false, code: "INSUFFICIENT_BALANCE" },
  );
  assert.deepEqual(seed.history, []);
});

test("mint and burn preserve other balances and honor operation IDs", () => {
  const seed = seedLedger();
  const order = { id: "deposit", amountAtomic: 1_000_000, expiresAt: buy.expiresAt };
  const deposit = mint(seed, order, now);
  assert.ok(deposit.ok);
  assert.deepEqual(mint(deposit.ledger, order, now), deposit);
  assert.deepEqual(
    mint(deposit.ledger, order, order.expiresAt),
    deposit,
    "a retry after a lost response returns the existing credit, even after expiry",
  );
  assert.deepEqual(mint(seed, order, order.expiresAt), { ok: false, code: "QUOTE_EXPIRED" });
  assert.equal(deposit.ledger.balanceAtomic, seed.balanceAtomic + order.amountAtomic);
  const withdrawal = burn(deposit.ledger, { ...order, id: "withdraw" }, now);
  assert.ok(withdrawal.ok);
  assert.equal(withdrawal.ledger.balanceAtomic, seed.balanceAtomic);
  assert.deepEqual(withdrawal.ledger.positions, seed.positions);
});

test("store round trips isolate identities and keep the signed history within the cookie budget", () => {
  const seed = seedLedger();
  const memory = new MemoryStore();
  assert.deepEqual(memory.load(memory.save(seed)), seed);
  assert.equal(memory.load(seedLedger().id), undefined);

  const store = new CookieStore("test-secret");
  let ledger = seed;
  for (let index = 0; index < 10; index++) {
    const result = applyLedgerCommand(
      ledger,
      { ...buy, id: `order-${index}`, amountAtomic: MIN_BUY_ATOMIC },
      now,
    );
    assert.ok(result.ok);
    ledger = result.ledger;
  }
  const value = store.save(ledger);
  assert.ok(value.length < 3_500);
  assert.deepEqual(new CookieStore("test-secret").load(value), ledger);
  assert.equal(new CookieStore("different-secret").load(value), undefined);
  assert.equal(store.load(`${value[0] === "a" ? "b" : "a"}${value.slice(1)}`), undefined);
  assert.deepEqual(applyLedgerCommand(ledger, buy, now), { ok: false, code: "BUSY" });
  const aged = applyLedgerCommand(ledger, { ...buy, expiresAt: now + 60_000 }, now + 30_000);
  assert.ok(aged.ok);
  assert.equal(aged.ledger.history.length, 10);
});
