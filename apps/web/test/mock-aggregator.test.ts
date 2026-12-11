import assert from "node:assert/strict";
import { test } from "node:test";
import {
  executeMockQuote,
  mockBuyQuotes,
  mockSellQuote,
} from "../src/server/mock-trading/aggregator";
import { assessIssuers, type AssessmentInput } from "../src/server/mock-trading/assessment";
import { seedLedger } from "../src/server/mock-trading/ledger";
import { mockPortfolio } from "../src/server/mock-trading/portfolio";
import { mockStockQuotes } from "../src/server/mock-trading/quote-adapter";

const evidence = {
  sourceUrl: "https://example.com",
  verifiedAt: "2026-12-11",
  reviewer: "fixture",
};
const tokens = ["AAPLB", "AAPLon", "AAPLx"] as const;
const now = Date.parse("2026-12-11T15:00:00Z");
const secret = "fixture-secret";

function fixture(costs: number[]): AssessmentInput[] {
  return tokens.map((token, index) => ({
    token,
    costPerShare: costs[index],
    slippage: 0.002,
    reserve: { value: { passes: true, score: [0.75, 0.95, 0.85][index] }, evidence },
    rights: { value: { passes: true, score: [0.8, 0.85, 0.8][index] }, evidence },
    tradable: { value: true, evidence },
  }));
}

test("assessment favors quality within 0.05% and otherwise chooses the cheapest eligible offer", () => {
  const close = assessIssuers(fixture([6_401_352, 6_404_443, 6_411_514]));
  assert.equal(close.winner, "AAPLon");
  assert.equal(close.reason, "qualityTieBreak");
  assert.deepEqual(
    close.candidates.map(({ quality }) => quality.toFixed(3)),
    ["0.775", "0.900", "0.825"],
  );
  assert.equal(assessIssuers(fixture([6_411_370, 6_412_149, 6_408_035])).winner, "AAPLx");
});

test("1% slippage fails, all-fail falls back to cheapest, and unverified facts fail", () => {
  const offers = fixture([6_401_352, 6_404_443, 6_411_514]);
  offers[0].slippage = 0.01;
  offers[1].slippage = 0.0099;
  const checks = assessIssuers(offers).candidates.map((candidate) => candidate.checks.liquidity);
  assert.deepEqual(checks, [false, true, true]);
  const allFail = assessIssuers(offers.map((offer) => ({ ...offer, tradable: { value: true } })));
  assert.equal(allFail.allFail, true);
  assert.equal(allFail.winner, "AAPLB");
  const unverified = assessIssuers([
    {
      ...offers[0],
      reserve: { value: { passes: true, score: 0.75 } },
      rights: { value: { passes: true, score: 0.8 } },
    },
  ]);
  assert.equal(unverified.candidates[0].checks.reserves, false);
  assert.equal(unverified.candidates[0].checks.dividends, false);
  assert.equal(unverified.candidates[0].quality, 0);
});

test("the adapter quotes both reviewable issuers and executes the user's selection", () => {
  const seed = seedLedger();
  const body = mockStockQuotes("100000000", seed, secret, now);
  assert.equal(body.selection.decision.status, "recommended");
  assert.equal(body.scoring.candidates.length, 3);
  const selected = body.quotes.find(
    (quote) => quote.status === "quoted" && quote.token !== body.scoring.winner,
  );
  assert.ok(selected?.status === "quoted");
  const order = executeMockQuote(seed, secret, selected.quoteId, "buy", now);
  assert.ok(order.ok);
  assert.equal(
    order.ledger.positions[selected.token]?.tokenAtomic,
    Number(selected.output.amountAtomic),
  );
  assert.equal(order.ledger.balanceAtomic, seed.balanceAtomic - 100_000_000);
  assert.equal(mockPortfolio(order.ledger, now).history[0].status, "pending");
  assert.equal(mockPortfolio(order.ledger, now + 2_600).history[0].status, "filled");
  assert.deepEqual(executeMockQuote(seedLedger(), secret, selected.quoteId, "buy", now), {
    ok: false,
    code: "INVALID_QUOTE",
  });
  assert.deepEqual(executeMockQuote(seed, secret, selected.quoteId, "buy", now + 30_000), {
    ok: false,
    code: "QUOTE_EXPIRED",
  });
});

test("a change in the market session reports the price delta without booking the old order", () => {
  const seed = seedLedger();
  const closing = Date.parse("2026-12-11T21:00:00Z");
  const { offers } = mockBuyQuotes("100000000", seed, secret, closing - 1);
  const result = executeMockQuote(seed, secret, offers[0].quoteId, "buy", closing);
  assert.ok(!result.ok && result.code === "QUOTE_CHANGED");
  assert.ok(result.requotePct !== 0);
  assert.equal(result.quote.token, offers[0].token);
  assert.equal(seed.history.length, 0);
  assert.equal(executeMockQuote(seed, secret, result.quote.quoteId, "buy", closing).ok, true);
});

test("AAPLB executes via the mock API contract and sales consume the best bids across holdings", () => {
  let ledger = seedLedger();
  for (const token of tokens) {
    const { offers } = mockBuyQuotes("100000000", ledger, secret, now);
    const quote = offers.find((offer) => offer.token === token);
    assert.ok(quote);
    const buy = executeMockQuote(ledger, secret, quote.quoteId, "buy", now);
    assert.ok(buy.ok);
    ledger = buy.ledger;
  }
  assert.ok(ledger.positions.AAPLB);
  assert.equal(mockSellQuote("1", ledger, secret, now), undefined);
  const quote = mockSellQuote("0.30", ledger, secret, now);
  assert.ok(quote);
  assert.equal(Object.keys(quote.lots).length, 2);
  const sale = executeMockQuote(ledger, secret, quote.quoteId, "sell", now);
  assert.ok(sale.ok);
  assert.equal(sale.ledger.balanceAtomic - ledger.balanceAtomic, quote.amountAtomic);
  assert.ok(quote.amountAtomic > 0);
  const previousCost = Object.values(ledger.positions).reduce(
    (sum, position) => sum + position.costAtomic,
    0,
  );
  const remainingCost = Object.values(sale.ledger.positions).reduce(
    (sum, position) => sum + position.costAtomic,
    0,
  );
  assert.ok(remainingCost < previousCost && remainingCost > 0);
});
