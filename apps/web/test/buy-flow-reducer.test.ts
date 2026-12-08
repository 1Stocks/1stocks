import assert from "node:assert/strict";
import test from "node:test";
import type {
  BuyToken,
  IssuerEvaluation,
  IssuerSelection,
  StockQuotesResponse,
} from "@1stocks/shared";
import { buyFlowReducer } from "../src/features/buy-stock/model/buy-flow-reducer";
import type { QuoteSet, Step } from "../src/features/buy-stock/model/buy-types";
import type { QuotedToken } from "../src/features/buy-stock/model/quote-display";

const future = "2026-06-01T00:00:10.000Z";
const past = "2026-06-01T00:00:00.000Z";
const now = Date.parse("2026-06-01T00:00:05.000Z");

function quoted(token: BuyToken, expiresAt = future): QuotedToken {
  return {
    status: "quoted",
    token,
    quoteId: `quote-${token}`,
    fetchedAt: "2026-06-01T00:00:00.000Z",
    expiresAt,
    router: null,
    output: { symbol: token, mint: "mint", decimals: 8, amountAtomic: "100" },
    minimumOutputAtomic: "90",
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

const route: Extract<IssuerSelection["decision"], { status: "recommended" }>["route"] = {
  id: "route",
  issuer: "xstocks",
  funding: { chainId: "1", address: "funding" },
  deployment: { chainId: "1", address: "deployment" },
  provider: "lifi",
  tool: null,
};

function quoteSet(expiresAt = future, token: BuyToken = "AAPLx"): QuoteSet {
  const quote = quoted(token, expiresAt);
  const decision: IssuerSelection["decision"] = {
    status: "recommended",
    token,
    quoteId: quote.quoteId,
    reason: "LOWEST_VERIFIED_EXECUTION_COST",
    route,
  };
  const data: StockQuotesResponse = {
    source: "LI.FI",
    cluster: "solana-mainnet",
    mode: "quote-only",
    input: { symbol: "IDRX", mint: "idrx", decimals: 2, amountAtomic: "5000000" },
    quotes: [quote, quoted(token === "AAPLx" ? "AAPLon" : "AAPLx", expiresAt)],
    selection: {
      decision,
      candidates: [quotable("AAPLx"), quotable("AAPLon")],
    },
  };
  return { amount: "50000", side: "buy", data };
}

const detail: Step = { name: "detail" };

test("quotesLoaded stores a detail offer or opens compare on the current quote", () => {
  const set = quoteSet();
  const offered = buyFlowReducer(detail, {
    type: "quotesLoaded",
    set,
    destination: "detail",
    now,
  });
  assert.equal(offered.name, "detail");
  if (offered.name !== "detail") return;
  assert.equal(offered.offer?.amount, "50000");

  const compared = buyFlowReducer(detail, {
    type: "quotesLoaded",
    set,
    destination: "compare",
    now,
  });
  assert.equal(compared.name, "compare");
  if (compared.name !== "compare") return;
  assert.equal(compared.selected?.token, "AAPLx");
});

test("openCompare, selectQuote, openReview, and confirm walk the fresh quote", () => {
  const set = quoteSet();
  const withOffer = buyFlowReducer(detail, {
    type: "quotesLoaded",
    set,
    destination: "detail",
    now,
  });
  const compared = buyFlowReducer(withOffer, { type: "openCompare", now });
  assert.equal(compared.name, "compare");
  if (compared.name !== "compare") return;
  const selected = buyFlowReducer(compared, { type: "selectQuote", quoteId: "quote-AAPLon", now });
  assert.equal(selected.name, "compare");
  if (selected.name !== "compare") return;
  assert.equal(selected.selected?.token, "AAPLon");
  const review = buyFlowReducer(selected, { type: "openReview", now });
  assert.equal(review.name, "review");
  if (review.name !== "review") return;
  assert.equal(review.review.quote.token, "AAPLon");
  const result = buyFlowReducer(review, { type: "confirm", now });
  assert.equal(result.name, "result");
});

test("expired quotes cannot be selected, reviewed, or confirmed", () => {
  const set = quoteSet(past);
  const expiredAt = Date.parse(past);
  const compared = buyFlowReducer(detail, {
    type: "quotesLoaded",
    set,
    destination: "compare",
    now: expiredAt,
  });
  assert.equal(compared.name, "compare");
  if (compared.name !== "compare") return;
  assert.equal(compared.selected, null);
  const stillCompared = buyFlowReducer(compared, {
    type: "selectQuote",
    quoteId: "quote-AAPLx",
    now: expiredAt,
  });
  assert.equal(stillCompared.name, "compare");
  if (stillCompared.name !== "compare") return;
  assert.equal(stillCompared.selected, null);
  assert.equal(
    buyFlowReducer(stillCompared, { type: "openReview", now: expiredAt }).name,
    "compare",
  );

  const fresh = quoteSet();
  const review = buyFlowReducer(
    buyFlowReducer(detail, { type: "quotesLoaded", set: fresh, destination: "detail", now }),
    { type: "openReview", now },
  );
  assert.equal(review.name, "review");
  assert.equal(buyFlowReducer(review, { type: "confirm", now: Date.parse(future) }).name, "review");
});

test("editAmount and backToDetail clear the offer, and review can return to compare", () => {
  const set = quoteSet();
  const offered = buyFlowReducer(detail, {
    type: "quotesLoaded",
    set,
    destination: "detail",
    now,
  });
  const cleared = buyFlowReducer(offered, { type: "editAmount" });
  assert.deepEqual(cleared, { name: "detail" });
  const review = buyFlowReducer(offered, { type: "openReview", now });
  const back = buyFlowReducer(review, { type: "backToCompare" });
  assert.equal(back.name, "compare");
  if (back.name !== "compare") return;
  assert.equal(back.selected?.quoteId, "quote-AAPLx");
  assert.deepEqual(buyFlowReducer(back, { type: "backToDetail" }), { name: "detail" });
});
