import "server-only";

import type { NextRequest } from "next/server";
import { profileWithMockLedger } from "@/server/mock-trading/portfolio";
import { mockLedgerSession, mockResponse, mockTradingEnabled } from "@/server/mock-trading/session";
import { buildTradingProfile } from "@/server/trading-profile";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const headers = { "Cache-Control": "no-store" };

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ symbol: string }> },
): Promise<Response> {
  const { symbol } = await params;
  const profile = buildTradingProfile(symbol);
  if (!profile) return Response.json({ error: "unknown-symbol" }, { status: 404, headers });
  if (mockTradingEnabled()) {
    const session = mockLedgerSession(request);
    if (!session) return mockResponse({ code: "QUOTE_NOT_CONFIGURED" }, 503);
    return mockResponse(profileWithMockLedger(profile, session.ledger), 200, session);
  }
  return Response.json(profile, { headers });
}
