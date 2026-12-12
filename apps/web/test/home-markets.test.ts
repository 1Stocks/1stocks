import assert from "node:assert/strict";
import test from "node:test";
import { validateCustomDateRange } from "../src/features/home/model/date-range";
import { getEmptyHomeDashboard, getMockHomeDashboard } from "../src/mocks/home.mock";
import { getMockMarkets } from "../src/mocks/markets.mock";

test("validateCustomDateRange accepts valid ranges and rejects invalid ones", () => {
  assert.deepEqual(validateCustomDateRange("2026-11-01", "2026-11-30", "2026-12-04"), {
    valid: true,
  });
  assert.deepEqual(validateCustomDateRange("", "2026-11-30", "2026-12-04"), {
    valid: false,
    error: "missingDates",
  });
  assert.deepEqual(validateCustomDateRange("2026-12-01", "2026-11-01", "2026-12-04"), {
    valid: false,
    error: "endBeforeStart",
  });
  assert.deepEqual(validateCustomDateRange("2026-11-01", "2026-12-10", "2026-12-04"), {
    valid: false,
    error: "futureDate",
  });
});

test("getEmptyHomeDashboard records no assets and keeps the Apple preview", () => {
  const data = getEmptyHomeDashboard();
  assert.equal(data.isEmptyAccount, true);
  assert.equal(data.totalAssetsIdr, 0);
  assert.equal(data.recentActivity.length, 0);
  assert.equal(data.featuredStock.name, "Apple");
  assert.equal(data.featuredStock.href, "/stocks/aapl");
});

test("getMockHomeDashboard returns featured stock and history points", () => {
  const data = getMockHomeDashboard({ range: "24h" });
  assert.equal(data.featuredStock.symbol, "AAPL");
  assert.ok(data.history.length > 10);
  assert.ok(data.totalAssetsIdr > 0);
});

test("getMockMarkets filters by category, exchange, and query", () => {
  const all = getMockMarkets({ pageSize: 50 });
  assert.ok(all.total > 0);
  assert.equal(all.items[0]?.ticker, "AAPL");
  assert.equal(all.items[0]?.available, true);

  const search = getMockMarkets({ q: "apple" });
  assert.equal(search.items.length, 1);
  assert.equal(search.items[0]?.ticker, "AAPL");

  const empty = getMockMarkets({ q: "nonexistent-ticker-xyz" });
  assert.equal(empty.items.length, 0);
  assert.equal(empty.total, 0);

  const byName = getMockMarkets({ q: "MercadoLibre" });
  const meli = byName.items.find((item) => item.ticker === "MELI");
  assert.equal(meli?.name, "MercadoLibre");
  assert.ok(getMockMarkets({ q: "MELI" }).items.some((item) => item.name === "MercadoLibre"));
});

test("seven-day graphs prefer Twelve Data per stock and use prototype values in demo mode", () => {
  const actual = [100, 98, 102, 106, 107, 105, 109];
  const response = getMockMarkets({ demoTrend: true, trends: { AAPL: actual }, pageSize: 50 });
  const apple = response.items.find(({ ticker }) => ticker === "AAPL");
  const tesla = response.items.find(({ ticker }) => ticker === "TSLA");
  assert.deepEqual(apple?.sparkline, actual);
  assert.equal(apple?.sparklineSource, "twelve-data");
  assert.equal(tesla?.sparkline.length, 7);
  assert.equal(tesla?.sparklineSource, "prototype");
  assert.deepEqual(getMockMarkets({ q: "apple" }).items[0]?.sparkline, []);
});
