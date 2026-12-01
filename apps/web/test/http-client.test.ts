import assert from "node:assert/strict";
import test from "node:test";
import { fetchJson, HttpError } from "../src/lib/http-client";

const original = globalThis.fetch;

test.afterEach(() => {
  globalThis.fetch = original;
});

test("returns parsed JSON when the response is ok", async () => {
  globalThis.fetch = async () => Response.json({ ok: true });
  assert.deepEqual(await fetchJson("https://example.test/ok"), { ok: true });
});

test("throws HttpError with the response code", async () => {
  globalThis.fetch = async () => Response.json({ code: "RATE_LIMITED" }, { status: 500 });
  await assert.rejects(
    () => fetchJson("https://example.test/fail"),
    (error: unknown) =>
      error instanceof HttpError && error.status === 500 && error.code === "RATE_LIMITED",
  );
});

test("rejects when the request times out", async () => {
  globalThis.fetch = async (_url, init) => {
    await new Promise((_resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("not aborted")), 1_000);
      init?.signal?.addEventListener("abort", () => {
        clearTimeout(timer);
        reject(init.signal?.reason ?? new Error("aborted"));
      });
    });
    return Response.json({});
  };
  await assert.rejects(() => fetchJson("https://example.test/slow", { timeoutMs: 30 }));
});
