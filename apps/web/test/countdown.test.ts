import assert from "node:assert/strict";
import test from "node:test";
import { formatCountdown } from "../src/components/common/countdown";

const minute = 60_000;

test("countdown text counts whole seconds down to zero", () => {
  const now = Date.parse("2026-11-30T12:00:00.000Z");
  assert.equal(formatCountdown(now + 90 * 1000, now), "01:30");
  assert.equal(formatCountdown(now + 1000, now), "00:01");
  assert.equal(formatCountdown(now + 59_999, now), "00:59");
  assert.equal(formatCountdown(now + minute * 60, now), "1:00:00");
  assert.equal(formatCountdown(now + minute * 61 + 1000, now), "1:01:01");
  assert.equal(formatCountdown(now, now), "00:00");
  assert.equal(formatCountdown(now - 5000, now), "00:00");
  assert.equal(formatCountdown(Number.NaN, now), "00:00");
});
