import assert from "node:assert/strict";
import test from "node:test";
import { displayQuote } from "../src/features/buy-stock/model/display-quote";

const rate = 16_650;

test("shows the reference price in rupiah when that is the preference", () => {
  assert.equal(displayQuote("idr", "id", 351.8, 5_857_470, rate), "Rp5.857.470");
});

test("converts a dollar close into rupiah with the page rate", () => {
  assert.equal(displayQuote("idr", "id", 348.62, null, rate), "Rp5.804.523");
});

test("shows the same prices in dollars when that is the preference", () => {
  assert.equal(displayQuote("usd", "id", 351.8, 5_857_470, rate), "US$351,80");
  assert.equal(displayQuote("usd", "id", 348.62, null, rate), "US$348,62");
});
