import assert from "node:assert/strict";
import test from "node:test";
import { tokenRegistry, type StockQuotesResponse } from "@1stocks/shared";
import { previewRoute } from "../src/issuer-selection";
import { explainIssuers, parseExplanation } from "../src/issuer-analysis";

function sample(expiresAt: string): StockQuotesResponse {
  return {
    source: "LI.FI",
    cluster: "solana-mainnet",
    mode: "quote-only",
    input: {
      symbol: "IDRX",
      mint: tokenRegistry.IDRX.solanaMainnet.mint.address,
      amountAtomic: "100000",
      decimals: 2,
    },
    quotes: [
      {
        status: "quoted",
        token: "AAPLx",
        quoteId: "test",
        fetchedAt: new Date().toISOString(),
        expiresAt,
        router: null,
        route: previewRoute("AAPLx", "test", null),
        output: {
          symbol: "AAPLx",
          mint: tokenRegistry.AAPLx.solanaMainnet.mint.address,
          amountAtomic: "11",
          decimals: 8,
        },
        minimumOutputAtomic: "10",
        idrxPerToken: "0",
        feeCosts: [],
        gasCosts: [],
      },
    ],
    selection: {
      candidates: [],
      decision: { status: "unavailable", reason: "MISSING_COMPARISON_DATA" },
    },
  };
}

test("rejects unknown evidence and empty explanations", () => {
  const allowed = new Set(["profile-AAPLx"]);
  assert.equal(
    parseExplanation({ points: [{ text: "Test", evidence: ["quote-AAPLon"] }] }, allowed),
    null,
  );
  assert.equal(parseExplanation({ points: [] }, allowed), null);
});

test("abstains without fresh quotes and never calls the model", async () => {
  const request: typeof fetch = async () => {
    assert.fail("Model should never be called");
  };
  assert.deepEqual(await explainIssuers(sample("2020-01-01"), "test", "test", request), {
    status: "NO_FRESH_QUOTES",
  });
});

test("parses structured output and handles provider rate limits and invalid evidence", async () => {
  const data = sample(new Date(Date.now() + 60_000).toISOString());
  const model =
    (evidence: string): typeof fetch =>
    async () =>
      Response.json({
        status: "completed",
        output: [
          {
            type: "message",
            content: [
              {
                type: "output_text",
                text: JSON.stringify({
                  points: [
                    {
                      text: "Rujukan penerbit Apple.",
                      evidence: ["terms-AAPLx", "terms-AAPLon", evidence],
                    },
                    {
                      text: "AAPLB dibatasi untuk Indonesia.",
                      evidence: ["terms-AAPLB", "policy-bstocks"],
                    },
                  ],
                }),
              },
            ],
          },
        ],
      });
  assert.equal((await explainIssuers(data, "test", "test", model("eligibility"))).status, "OK");
  assert.equal(
    (await explainIssuers(data, "test", "test", model("quote-AAPLon"))).status,
    "INVALID_MODEL_OUTPUT",
  );
  assert.equal(
    (await explainIssuers(data, "test", "test", async () => new Response(null, { status: 429 })))
      .status,
    "RATE_LIMITED",
  );
});

test("allows citations to official catalog entries with their network restrictions", async () => {
  const data = sample(new Date(Date.now() + 60_000).toISOString());
  const request: typeof fetch = async (_url, options) => {
    const payload = JSON.parse(String(options?.body));
    const input = JSON.parse(payload.input);
    const policy = input.issuerPolicies.find(
      (item: { id: string }) => item.id === "policy-bstocks",
    );
    assert.equal(policy.jurisdiction, "ID");
    assert.equal(policy.status, "RESTRICTED");
    assert.equal(input.routeEvidence[0].kind, "same-chain");
    assert.equal(input.routeEvidence[0].provider, "LI.FI");
    assert.equal(input.routeEvidence[0].mode, "quote-only");
    assert.deepEqual(
      input.issuerTerms.map((p: { token: string }) => p.token),
      ["AAPLx", "AAPLon", "AAPLB"],
    );
    for (const term of input.issuerTerms) {
      assert.ok(term.source.startsWith("https://"));
      assert.match(term.reviewedAt, /^\d{4}-\d{2}-\d{2}$/);
      assert.ok(term.disclosed);
    }
    const catalog = input.officialCatalog;
    const bstocks = catalog.find((item: { id: string }) => item.id === "catalog-bstocks");
    assert.equal(bstocks.symbol, "AAPLB");
    assert.ok(["unsupported-chain", "stale"].includes(bstocks.status));
    assert.equal(bstocks.deployments[0].chain, "eip155:56");
    const points = payload.text.format.schema.properties.points;
    assert.equal(points.minItems, 1);
    assert.equal(points.maxItems, 3);
    const citations = points.items.properties.evidence;
    assert.equal(citations.minItems, 1);
    assert.equal(citations.maxItems, 3);
    assert.ok(citations.items.enum.includes(bstocks.id));
    assert.ok(citations.items.enum.includes("policy-bstocks"));
    assert.ok(citations.items.enum.includes("route-AAPLx"));
    return Response.json({
      status: "completed",
      output: [
        {
          type: "message",
          content: [
            {
              type: "output_text",
              text: JSON.stringify({
                points: [
                  {
                    text: "Dokumen xStocks dan Ondo menjelaskan instrumennya.",
                    evidence: ["terms-AAPLx", "terms-AAPLon"],
                  },
                  {
                    text: "AAPLB di BNB dibatasi untuk Indonesia.",
                    evidence: [bstocks.id, "terms-AAPLB", "policy-bstocks"],
                  },
                ],
              }),
            },
          ],
        },
      ],
    });
  };
  assert.equal((await explainIssuers(data, "test", "test", request)).status, "OK");
});

test("refuses test-token funding and an Apple test mint before calling OpenAI", async () => {
  const data = sample(new Date(Date.now() + 60000).toISOString());
  const request = async () => {
    throw new Error("Unexpected model call");
  };
  const mock = "35Tj3MVV2tRXsD8FFptWnrw1qGxQUeghDkRjPFSLcegg";
  assert.equal(
    (
      await explainIssuers(
        { ...data, input: { ...data.input, mint: mock } },
        "test",
        "test",
        request,
      )
    ).status,
    "INVALID_QUOTE_EVIDENCE",
  );
  const quotes = data.quotes.map((q) =>
    q.status === "quoted" ? { ...q, output: { ...q.output, mint: mock } } : q,
  );
  assert.equal(
    (await explainIssuers({ ...data, quotes }, "test", "test", request)).status,
    "INVALID_QUOTE_EVIDENCE",
  );
});
