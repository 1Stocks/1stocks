import assert from "node:assert/strict";
import test from "node:test";
import { explainMockIssuers } from "../src/server/mock-trading/issuer-analysis";
import { seedLedger } from "../src/server/mock-trading/ledger";
import { mockStockQuotes } from "../src/server/mock-trading/quote-adapter";
import { readAnalysisQuotes, signAnalysisQuotes } from "../src/server/quote-analysis-proof";

const amount = "10000000";
const key = "fixture-model-key";

test("explains the signed demo assessment using only simulated comparison data", async () => {
  const quotes = mockStockQuotes(amount, seedLedger(), "fixture-ledger-key");
  const analysisProof = signAnalysisQuotes("AAPL", quotes, key);
  const snapshot = readAnalysisQuotes("AAPL", { ...quotes, analysisProof }, amount, key);
  assert.ok(snapshot?.source === "mock");
  assert.equal(
    readAnalysisQuotes("AAPL", { ...quotes, analysisProof, cluster: "solana-devnet" }, amount, key),
    null,
  );

  const text = "Dalam simulasi ini, AI menjelaskan hasil pemeriksaan demo.";
  const result = await explainMockIssuers(snapshot, key, "test-model", async (_url, options) => {
    const request = JSON.parse(String(options?.body));
    assert.equal(request.store, false);
    const { allFail, winner, reason, candidates } = quotes.scoring;
    assert.deepEqual(JSON.parse(request.input), {
      recommendedToken: allFail ? null : winner,
      reason,
      candidates,
    });
    return Response.json({
      status: "completed",
      output: [
        { type: "reasoning" },
        { type: "message", content: [{ type: "output_text", text }] },
      ],
    });
  });
  assert.deepEqual(result, {
    status: "OK",
    model: "test-model",
    points: [{ text, evidence: [] }],
    freshness: [],
  });
});

test("skips expired demo snapshots and rejects failed model responses", async () => {
  const expired = mockStockQuotes(amount, seedLedger(), "fixture-ledger-key", Date.now() - 60_000);
  assert.deepEqual(
    await explainMockIssuers(expired, key, "test-model", async () => assert.fail("model called")),
    { status: "NO_FRESH_QUOTES" },
  );

  const fresh = mockStockQuotes(amount, seedLedger(), "fixture-ledger-key");
  assert.deepEqual(
    await explainMockIssuers(
      fresh,
      key,
      "test-model",
      async () => new Response(null, { status: 429 }),
    ),
    { status: "RATE_LIMITED" },
  );
  assert.deepEqual(
    await explainMockIssuers(fresh, key, "test-model", async () =>
      Response.json({ status: "completed", output: [] }),
    ),
    { status: "INVALID_MODEL_OUTPUT" },
  );
});
