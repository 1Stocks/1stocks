import { NextResponse, type NextRequest } from "next/server";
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
