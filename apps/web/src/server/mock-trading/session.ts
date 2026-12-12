import { NextResponse, type NextRequest } from "next/server";
import { quotedStock } from "@1stocks/shared";
import { signAnalysisQuotes } from "@/server/quote-analysis-proof";
import type { MockBuyQuotes } from "@/types/quote.types";
import type { Ledger } from "./ledger";
import { openLedger } from "./ledger-store";
import { mockDevnetEnabled } from "./devnet-config";

const COOKIE = "mock-idrx-ledger";
const headers = { "Cache-Control": "no-store" };

export function mockTradingEnabled() {
  return process.env.MOCK_TRADING === "true" && !mockDevnetEnabled();
}

export function mockLedgerSession(request: NextRequest, reset = false) {
  return openLedger(request.cookies.get(COOKIE)?.value, reset);
}

export function mockResponse(
  data: unknown,
  status = 200,
  session?: NonNullable<ReturnType<typeof mockLedgerSession>>,
  updated?: Ledger,
) {
  const response = NextResponse.json(data, { status, headers });
  if (session && (session.isNew || updated)) {
    response.cookies.set(COOKIE, session.store.save(updated ?? session.ledger), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.VERCEL !== undefined,
      path: "/",
    });
  }
  return response;
}

export function mockBuyQuoteResponse(
  data: MockBuyQuotes,
  session?: NonNullable<ReturnType<typeof mockLedgerSession>>,
) {
  const key = process.env.OPENAI_API_KEY;
  if (key) {
    const analysisProof = signAnalysisQuotes(quotedStock.ticker, data, key);
    return mockResponse({ ...data, analysisProof }, 200, session);
  }
  if (process.env.NODE_ENV === "development") {
    const { allFail, reason, winner } = data.scoring;
    console.info(
      "[issuer-analysis]",
      JSON.stringify({
        status: "SKIPPED",
        source: data.cluster,
        reason: "OPENAI_API_KEY is missing.",
        summary:
          "Demo rules check reserves, liquidity, tradability, and dividend rights, then compare cost and issuer quality.",
        result: { recommendedToken: allFail ? null : winner, reason },
      }),
    );
  }
  return mockResponse(data, 200, session);
}
