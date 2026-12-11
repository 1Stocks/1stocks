import type { NextRequest } from "next/server";
import { mockLedgerSession, mockResponse, mockTradingEnabled } from "@/server/mock-trading/session";

export const runtime = "nodejs";

export function POST(request: NextRequest) {
  if (!mockTradingEnabled() || process.env.NODE_ENV === "production") {
    return mockResponse({ code: "NOT_FOUND" }, 404);
  }
  const session = mockLedgerSession(request, true);
  if (!session) return mockResponse({ code: "QUOTE_NOT_CONFIGURED" }, 503);
  return mockResponse({ balanceIdr: session.ledger.balanceAtomic / 100 }, 200, session);
}
