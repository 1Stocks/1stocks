import assert from "node:assert/strict";
import test from "node:test";
import {
  readAnalysisBody,
  readAnalysisQuotes,
  signAnalysisQuotes,
} from "../src/server/quote-analysis-proof";

test("issuer analysis only accepts the original quote snapshot and matching amount", () => {
  const key = "local-test-key";
  const quotes = { side: "buy", input: { amountAtomic: "10000000" }, quotes: [{ id: "first" }] };
  const snapshot = { ...quotes, analysisProof: signAnalysisQuotes("AAPL", quotes, key) };
  assert.deepEqual(readAnalysisQuotes("AAPL", snapshot, "10000000", key), quotes);
  assert.equal(readAnalysisQuotes("AAPL", snapshot, "10000001", key), null);
  assert.equal(
    readAnalysisQuotes("AAPL", { ...snapshot, quotes: [{ id: "second" }] }, "10000000", key),
    null,
  );
});

test("issuer analysis rejects a body above its size limit", async () => {
  const request = new Request("http://localhost", { method: "POST", body: " ".repeat(65_537) });
  assert.equal(await readAnalysisBody(request), null);
});
