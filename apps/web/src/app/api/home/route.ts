import { NextResponse, type NextRequest } from "next/server";
import { getEmptyHomeDashboard, getMockHomeDashboard } from "@/mocks/home.mock";
import { dashboardDataSource } from "@/server/dashboard-data-source";
import { mockPortfolio } from "@/server/mock-trading/portfolio";
import { mockLedgerSession, mockResponse } from "@/server/mock-trading/session";
import type { DateRangePreset } from "@/types/home.types";

const VALID_RANGES = new Set<DateRangePreset>(["24h", "7d", "30d", "90d", "1y", "custom"]);

export async function GET(request: NextRequest) {
  const source = dashboardDataSource();
  if (source === "ledger") {
    const session = mockLedgerSession(request);
    if (!session) return mockResponse({ code: "NOT_CONFIGURED" }, 503);
    const portfolio = mockPortfolio(session.ledger);
    const stockValueIdr = portfolio.holdings.reduce((sum, holding) => sum + holding.valueIdr, 0);
    return mockResponse(
      {
        ...getEmptyHomeDashboard(),
        isEmptyAccount: !portfolio.balanceIdr && !portfolio.holdings.length,
        rupiahBalanceIdr: portfolio.balanceIdr,
        sharesHeld: Number(portfolio.holdingsShares),
        stockValueIdr,
        totalAssetsIdr: stockValueIdr + portfolio.balanceIdr,
      },
      200,
      session,
    );
  }
  if (source === "mock-devnet" || process.env.USE_MOCK_DATA !== "true") {
    return NextResponse.json(getEmptyHomeDashboard());
  }

  const { searchParams } = request.nextUrl;
  const rawRange = searchParams.get("range") as DateRangePreset | null;
  const range = rawRange && VALID_RANGES.has(rawRange) ? rawRange : "30d";
  const from = searchParams.get("from") ?? undefined;
  const to = searchParams.get("to") ?? undefined;

  return NextResponse.json(getMockHomeDashboard({ range, from, to }));
}
