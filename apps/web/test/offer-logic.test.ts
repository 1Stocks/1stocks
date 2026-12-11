import assert from "node:assert/strict";
import test from "node:test";
import type {
  BuyToken,
  IssuerEvaluation,
  IssuerSelection,
  StockQuoteResult,
  StockQuotesResponse,
} from "@1stocks/shared";
import type { QuoteSet } from "../src/features/buy-stock/model/buy-types";
import {
  explainExclusion,
  isCurrentCandidate,
  summarizeOffer,
} from "../src/features/buy-stock/model/offer-logic";
type QuotedToken = Extract<StockQuoteResult, { status: "quoted" }>;

const future = "2026-06-01T00:00:10.000Z";
const past = "2026-06-01T00:00:00.000Z";
const now = Date.parse("2026-06-01T00:00:05.000Z");

function quoted(token: BuyToken, expiresAt: string, amountAtomic: string): QuotedToken {
  return {
    status: "quoted",
    token,
    quoteId: `quote-${token}`,
    fetchedAt: "2026-06-01T00:00:00.000Z",
    expiresAt,
    router: null,
    output: { symbol: token, mint: "mint", decimals: 8, amountAtomic },
    minimumOutputAtomic: amountAtomic,
    idrxPerToken: "1",
    feeCosts: [],
    gasCosts: [],
  };
}

function quotable(token: BuyToken): Extract<IssuerEvaluation, { status: "quotable" }> {
  return {
    token,
    status: "quotable",
    quoteId: `quote-${token}`,
    productEligibility: "verified",
    receiveBufferBps: 50,
    gaps: [],
  };
}

function quoteSet(
  decision: IssuerSelection["decision"],
  quotes: QuotedToken[],
  candidates: IssuerEvaluation[] = quotes.map((quote) => quotable(quote.token)),
): QuoteSet {
  const data: StockQuotesResponse = {
    source: "LI.FI",
    cluster: "solana-mainnet",
    mode: "quote-only",
    input: { symbol: "IDRX", mint: "idrx", decimals: 2, amountAtomic: "5000000" },
    quotes,
    selection: { decision, candidates },
  };
  return { amount: "50000", side: "buy", data };
}

test("cheapest recommended quote wins while it is current", () => {
  const expensive = quoted("AAPLx", future, "100");
  const cheapest = quoted("AAPLon", future, "250");
  const set = quoteSet(
    {
      status: "recommended",
      token: "AAPLon",
      quoteId: cheapest.quoteId,
      reason: "LOWEST_VERIFIED_EXECUTION_COST",
      route: {
        id: "route",
        issuer: "ondo",
        funding: { chainId: "1", address: "funding" },
        deployment: { chainId: "1", address: "deployment" },
        provider: "lifi",
        tool: null,
      },
    },
    [expensive, cheapest],
  );
  const summary = summarizeOffer(set, now);
  assert.equal(summary.quote?.token, "AAPLon");
  assert.equal(summary.quote?.output.amountAtomic, "250");
  assert.deepEqual(summary.title, { namespace: "buyStock", key: "decisions.recommendedTitle" });
});

test("expired quote is not current", () => {
  const expired = quoted("AAPLx", past, "100");
  const set = quoteSet(
    {
      status: "recommended",
      token: "AAPLx",
      quoteId: expired.quoteId,
      reason: "LOWEST_VERIFIED_EXECUTION_COST",
      route: {
        id: "route",
        issuer: "xstocks",
        funding: { chainId: "1", address: "funding" },
        deployment: { chainId: "1", address: "deployment" },
        provider: "lifi",
        tool: null,
      },
    },
    [expired],
  );
  const candidate = quotable("AAPLx");
  assert.equal(isCurrentCandidate(set, candidate, Date.parse(past)), false);
  const summary = summarizeOffer(set, Date.parse(past));
  assert.equal(summary.quote, undefined);
  assert.deepEqual(summary.title, {
    namespace: "buyStock",
    key: "decisions.comparisonExpiredTitle",
  });
});

test("excluded issuer explains with a reason key", () => {
  assert.deepEqual(explainExclusion("JURISDICTION_RESTRICTED"), {
    namespace: "buyStock",
    key: "exclusions.jurisdiction",
  });
  assert.deepEqual(explainExclusion("NO_ROUTE"), {
    namespace: "errors",
    key: "quote.noRoute",
  });
});
