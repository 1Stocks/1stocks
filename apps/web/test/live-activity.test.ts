import assert from "node:assert/strict";
import test from "node:test";
import {
  createLiveActivity,
  initialLiveActivity,
  liveActivityDelayMs,
} from "../src/features/buy-stock/model/live-activity";
import { mockLiveActivityEnabled } from "../src/features/buy-stock/model/live-activity-flag";
import { parseLiveActivity } from "../src/features/buy-stock/model/live-activity-event";

function sequence(values: number[]) {
  let index = 0;
  return () => {
    const value = values[index] ?? 0;
    index += 1;
    return value;
  };
}

test("a priced event is a buy, a rounded rupiah amount, and a one-letter mask", () => {
  const event = createLiveActivity({
    random: sequence([0, 0, 0]),
    at: "2026-12-10T12:00:00.000Z",
    id: "evt-1",
  });
  assert.equal(event.side, "buy");
  assert.equal(event.amountIdr, 100_000);
  assert.equal(event.shares, null);
  assert.match(event.nameMask, /^[a-z]•{5}$/);
  assert.deepEqual(Object.keys(event).sort(), [
    "amountIdr",
    "at",
    "id",
    "nameMask",
    "shares",
    "side",
  ]);
});

test("a share event keeps four decimal places and omits the rupiah amount", () => {
  const event = createLiveActivity({
    random: sequence([0.99, 0.6, 0]),
    at: "2026-12-10T12:00:00.000Z",
    id: "evt-2",
  });
  assert.equal(event.amountIdr, null);
  assert.equal(event.shares, "0.0100");
});

test("rupiah amounts stay inside the published range and on the rounding step", () => {
  const low = createLiveActivity({
    random: sequence([0, 0.1, 0]),
    at: "2026-12-10T12:00:00.000Z",
    id: "low",
  });
  const high = createLiveActivity({
    random: sequence([0, 0.1, 0.999]),
    at: "2026-12-10T12:00:00.000Z",
    id: "high",
  });
  assert.equal(low.amountIdr, 100_000);
  assert.equal(high.amountIdr, 5_000_000);
  assert.equal(low.amountIdr! % 100_000, 0);
  assert.equal(high.amountIdr! % 100_000, 0);
});

test("the opening batch has five unique buys, newest first", () => {
  const now = Date.parse("2026-12-10T12:00:00.000Z");
  const batch = initialLiveActivity(() => 0.2, now);
  assert.equal(batch.length, 5);
  assert.equal(new Set(batch.map((event) => event.id)).size, 5);
  const times = batch.map((event) => Date.parse(event.at));
  assert.deepEqual(
    times,
    [...times].sort((a, b) => b - a),
  );
  assert.equal(times[0], now);
  assert.ok(batch.every((event) => event.side === "buy"));
  assert.ok(batch.every((event) => (event.amountIdr === null) !== (event.shares === null)));
});

test("the delay is four to twelve seconds unless a test override is in range", () => {
  assert.equal(
    liveActivityDelayMs(() => 0),
    4_000,
  );
  assert.equal(
    liveActivityDelayMs(() => 0.9999),
    12_000,
  );
  assert.equal(
    liveActivityDelayMs(() => 0, "500"),
    500,
  );
  assert.equal(
    liveActivityDelayMs(() => 0, "50"),
    4_000,
  );
  assert.equal(
    liveActivityDelayMs(() => 0, "soon"),
    4_000,
  );
});

test("the client accepts a masked event and drops a payload that is not a mask", () => {
  const event = createLiveActivity({
    random: sequence([0, 0, 0]),
    at: "2026-12-10T12:00:00.000Z",
    id: "evt-3",
  });
  assert.deepEqual(parseLiveActivity(JSON.stringify(event)), event);
  assert.equal(parseLiveActivity(JSON.stringify({ ...event, nameMask: "not-a-mask" })), null);
  assert.equal(parseLiveActivity("not-json"), null);
});

test("the mock stream is on for development and previews, and off in production", () => {
  assert.equal(mockLiveActivityEnabled({ nodeEnv: "development" }), true);
  assert.equal(mockLiveActivityEnabled({ nodeEnv: "production", vercelEnv: "preview" }), true);
  assert.equal(mockLiveActivityEnabled({ nodeEnv: "production", vercelEnv: "production" }), false);
  assert.equal(
    mockLiveActivityEnabled({ nodeEnv: "production", vercelEnv: "preview", mock: "false" }),
    false,
  );
  assert.equal(
    mockLiveActivityEnabled({ nodeEnv: "production", vercelEnv: "production", publicFlag: "1" }),
    true,
  );
  assert.equal(mockLiveActivityEnabled({ nodeEnv: "development", publicFlag: "0" }), false);
});
