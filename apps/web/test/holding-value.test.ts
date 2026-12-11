import assert from "node:assert/strict";
import test from "node:test";
import { holdingFigures } from "../src/features/buy-stock/model/holding-value";

test("marks a holding to the current price and reports gain", () => {
  assert.deepEqual(
    holdingFigures({
      shares: "1",
      averagePriceIdr: 100,
      listedValueIdr: 1,
      currentPriceIdr: 110,
    }),
    { costIdr: 100, valueIdr: 110, gainIdr: 10, gainPct: 10 },
  );
});

test("reports a loss when the current price is below the average", () => {
  assert.deepEqual(
    holdingFigures({
      shares: "0.5",
      averagePriceIdr: 100,
      listedValueIdr: 1,
      currentPriceIdr: 80,
    }),
    { costIdr: 50, valueIdr: 40, gainIdr: -10, gainPct: -20 },
  );
});

test("falls back to the listed value when the current price is missing", () => {
  assert.deepEqual(
    holdingFigures({
      shares: "1",
      averagePriceIdr: 100,
      listedValueIdr: 90,
      currentPriceIdr: null,
    }),
    { costIdr: 100, valueIdr: 90, gainIdr: -10, gainPct: -10 },
  );
});

test("skips gain when the share amount cannot be priced", () => {
  assert.deepEqual(
    holdingFigures({
      shares: "nope",
      averagePriceIdr: 100,
      listedValueIdr: 90,
      currentPriceIdr: 110,
    }),
    { costIdr: null, valueIdr: 90, gainIdr: null, gainPct: null },
  );
});
