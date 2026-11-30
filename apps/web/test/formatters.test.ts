import assert from "node:assert/strict";
import test from "node:test";
import {
  formatDateTime,
  formatDecimalPoint,
  formatNumber,
  formatRupiah,
  formatUsd,
} from "../src/lib/formatters";

test("rupiah keeps Indonesian grouping and uses English separators", () => {
  assert.equal(formatRupiah(50_000, "id"), "Rp50.000");
  assert.equal(formatRupiah(50_000n, "id"), "Rp50.000");
  assert.equal(formatRupiah(50_000, "en"), "Rp50,000");
  assert.equal(formatRupiah(5_857_470, "id"), "Rp5.857.470");
});

test("dollars and plain numbers follow the active locale", () => {
  assert.equal(formatUsd(12.5, "id"), "US$12,50");
  assert.equal(formatUsd(12.5, "en"), "$12.50");
  assert.equal(formatNumber(250_000, "id"), "250.000");
  assert.equal(formatNumber(250_000, "en"), "250,000");
});

test("dates render in Asia/Jakarta for both locales", () => {
  const iso = "2026-06-15T03:04:05.000Z";
  assert.match(formatDateTime(iso, "id", { timeStyle: "medium" }), /10\.04\.05/);
  assert.match(formatDateTime(iso, "en", { timeStyle: "medium" }), /10:04:05/);
  assert.equal(formatDecimalPoint("1.25", "id"), "1,25");
  assert.equal(formatDecimalPoint("1.25", "en"), "1.25");
});
