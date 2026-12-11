import type { NextRequest } from "next/server";
import { z } from "zod";
import { executeMockQuote } from "@/server/mock-trading/aggregator";
import { mockLedgerSession, mockResponse, mockTradingEnabled } from "@/server/mock-trading/session";

export const runtime = "nodejs";

const orderSchema = z.object({
  quoteId: z.string().max(3_505),
  side: z.enum(["buy", "sell"]),
});

export async function POST(request: NextRequest) {
  if (!mockTradingEnabled()) return mockResponse({ code: "NOT_FOUND" }, 404);
  const input = orderSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return mockResponse({ code: "INVALID_QUOTE" }, 400);
  const session = mockLedgerSession(request);
  if (!session) return mockResponse({ code: "QUOTE_NOT_CONFIGURED" }, 503);
  const { quoteId, side } = input.data;
  const outcome = executeMockQuote(session.ledger, session.secret, quoteId, side);
  if (!outcome.ok) {
    return mockResponse(outcome, outcome.code === "INVALID_QUOTE" ? 400 : 409);
  }
  const updated = outcome.ledger !== session.ledger ? outcome.ledger : undefined;
  return mockResponse(outcome.receipt, 200, session, updated);
}
