import type { NextRequest } from "next/server";
import { mockPortfolio } from "@/server/mock-trading/portfolio";
import { mockLedgerSession, mockResponse, mockTradingEnabled } from "@/server/mock-trading/session";

export const runtime = "nodejs";

export function GET(request: NextRequest) {
  if (!mockTradingEnabled()) return mockResponse({ code: "NOT_FOUND" }, 404);
  const session = mockLedgerSession(request);
  if (!session) return mockResponse({ code: "QUOTE_NOT_CONFIGURED" }, 503);
  return mockResponse(mockPortfolio(session.ledger), 200, session);
}
