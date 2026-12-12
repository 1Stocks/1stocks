import assert from "node:assert/strict";
import test from "node:test";
import { isUsEquitySessionOpen } from "../src/features/buy-stock/model/market-session";
import { referencePriceDiverged } from "../src/features/buy-stock/model/price-change";
import {
  amountForPercent,
  assessTrade,
  idrToShares,
  parseShares,
  sharesToIdr,
} from "../src/features/buy-stock/model/trade-amount";

const openProfile = {
  side: "buy" as const,
  unit: "idr" as const,
  rawAmount: "100000",
  locale: "id" as const,
  tradable: true,
  marketOpen: true,
  accountRestricted: false,
  minOrderIdr: 50_000,
  balanceIdr: 5_889_000,
  holdingsShares: "0.0562",
  priceIdr: 5_857_470,
};

test("US equity session follows New York weekday hours", () => {
  assert.equal(isUsEquitySessionOpen(new Date("2026-12-07T15:00:00-05:00")), true);
  assert.equal(isUsEquitySessionOpen(new Date("2026-12-07T09:29:00-05:00")), false);
  assert.equal(isUsEquitySessionOpen(new Date("2026-12-07T16:00:00-05:00")), false);
  assert.equal(isUsEquitySessionOpen(new Date("2026-12-05T12:00:00-05:00")), false);
});

test("sell max stays within one issuer when the wallet holds multiple issuers", () => {
  const order = {
    ...openProfile,
    side: "sell" as const,
    unit: "shares" as const,
    holdingsShares: "0.02425724",
    maxSellShares: "0.00809108",
    minOrderIdr: 1,
  };
  assert.equal(amountForPercent(100, order), "0.00809108");
  assert.equal(assessTrade({ ...order, rawAmount: "0,02425724" }).issue, "exceeds-single-issuer");
  assert.equal(assessTrade({ ...order, rawAmount: "0,00809108" }).issue, null);
});

test("sell max in rupiah rounds down to a value the wallet can cover", () => {
  const order = {
    ...openProfile,
    side: "sell" as const,
    unit: "idr" as const,
    holdingsShares: "0.0106",
    priceIdr: 1_000,
    minOrderIdr: 1,
  };
  const rawAmount = amountForPercent(100, order);
  assert.equal(rawAmount, "10");
  assert.equal(assessTrade({ ...order, rawAmount }).issue, null);
});

test("reference price divergence ignores a missing quote price", () => {
  assert.equal(referencePriceDiverged(5_857_470, "0"), false);
  assert.equal(referencePriceDiverged(5_857_470, "5857470.00"), false);
  assert.equal(referencePriceDiverged(5_857_470, "1000000.00"), true);
});

test("share and rupiah amounts convert both ways and validate sell limits", () => {
  assert.equal(parseShares("0,02812", "id"), "0.02812");
  assert.equal(parseShares("0.02812", "en"), "0.02812");
  assert.equal(parseShares("0", "id"), null);
  const shares = idrToShares(200_000, 5_857_470);
  assert.ok(shares);
  const back = sharesToIdr(shares!, 5_857_470);
  assert.ok(back !== null && Math.abs(back - 200_000) <= 1);

  assert.equal(assessTrade({ ...openProfile, rawAmount: "" }).issue, "empty");
  assert.equal(assessTrade({ ...openProfile, rawAmount: "1000" }).issue, "below-minimum");
  assert.equal(assessTrade({ ...openProfile, rawAmount: "9000000" }).issue, "insufficient-balance");
  assert.equal(assessTrade({ ...openProfile, marketOpen: false }).issue, null);
  assert.equal(
    assessTrade({ ...openProfile, accountRestricted: true }).issue,
    "account-restricted",
  );
  assert.equal(assessTrade({ ...openProfile, tradable: false }).issue, "not-tradable");

  assert.equal(
    assessTrade({
      ...openProfile,
      side: "sell",
      unit: "shares",
      rawAmount: "0,02812",
      holdingsShares: "0",
    }).issue,
    "no-holdings",
  );
  assert.equal(
    assessTrade({
      ...openProfile,
      side: "sell",
      unit: "idr",
      rawAmount: "500000",
    }).issue,
    "exceeds-holdings",
  );
  const sized = assessTrade({
    ...openProfile,
    side: "sell",
    unit: "shares",
    rawAmount: "0,02812",
  });
  assert.equal(sized.issue, null);
  assert.equal(sized.shares, "0.02812");
});
