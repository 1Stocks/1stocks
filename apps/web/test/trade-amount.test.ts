import assert from "node:assert/strict";
import test from "node:test";
import { isUsEquitySessionOpen } from "../src/features/buy-stock/model/market-session";
import { referencePriceDiverged } from "../src/features/buy-stock/model/price-change";
import {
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
  assert.equal(assessTrade({ ...openProfile, marketOpen: false }).issue, "market-closed");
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
