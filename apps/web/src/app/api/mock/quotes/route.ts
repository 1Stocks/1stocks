import type { NextRequest } from "next/server";
import { readIdrxAmount, readShareAmount } from "@1stocks/core";
import { mockBuyQuotes, mockSellQuote } from "@/server/mock-trading/aggregator";
import { MIN_BUY_ATOMIC } from "@/server/mock-trading/ledger";
import { mockLedgerSession, mockResponse, mockTradingEnabled } from "@/server/mock-trading/session";

export const runtime = "nodejs";

export function GET(request: NextRequest) {
  if (!mockTradingEnabled()) return mockResponse({ code: "NOT_FOUND" }, 404);
  const session = mockLedgerSession(request);
  if (!session) return mockResponse({ code: "QUOTE_NOT_CONFIGURED" }, 503);
  const query = request.nextUrl.searchParams;
  if (query.get("side") === "sell") {
    const shares = readShareAmount(query.get("amountShares"));
    if (!shares) return mockResponse({ code: "INVALID_AMOUNT" }, 400);
    const quote = mockSellQuote(shares, session.ledger, session.secret);
    return quote
      ? mockResponse(quote, 200, session)
      : mockResponse({ code: "INSUFFICIENT_BALANCE" }, 409);
  }
  const amount = readIdrxAmount(query.get("amountIdrx"));
  if (!amount || Number(amount) < MIN_BUY_ATOMIC) {
    return mockResponse({ code: "INVALID_AMOUNT" }, 400);
  }
  return mockResponse(mockBuyQuotes(amount, session.ledger, session.secret), 200, session);
}
