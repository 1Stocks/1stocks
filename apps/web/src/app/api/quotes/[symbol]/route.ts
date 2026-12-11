import "server-only";
import type { NextRequest } from "next/server";
import { findSupportedStock } from "@1stocks/asset-catalog/supported-stocks";
import { readIdrxAmount, readShareAmount } from "@1stocks/core";
import { isAddress } from "@solana/kit";

import { stockQuoteService } from "@/server/stock-quotes";
import { MIN_BUY_ATOMIC } from "@/server/mock-trading/ledger";
import { mockStockQuotes } from "@/server/mock-trading/quote-adapter";
import { mockLedgerSession, mockResponse, mockTradingEnabled } from "@/server/mock-trading/session";
import { mockDevnetEnabled } from "@/server/mock-trading/devnet-config";
import { getMockDevnetQuotes } from "@/server/mock-trading/devnet-orders";
import { signAnalysisQuotes } from "@/server/quote-analysis-proof";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const headers = { "Cache-Control": "no-store" };

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ symbol: string }> },
): Promise<Response> {
  const { symbol } = await params;
  const stock = findSupportedStock(symbol);
  if (!stock) return Response.json({ error: "unsupported-symbol" }, { status: 404, headers });

  const url = new URL(request.url);
  const selling = url.searchParams.get("side") === "sell";
  const shares = selling ? readShareAmount(url.searchParams.get("amountShares")) : null;
  const amount = selling ? null : readIdrxAmount(url.searchParams.get("amountIdrx"));
  if (selling ? !shares : !amount) {
    return Response.json({ code: "INVALID_AMOUNT" }, { status: 400, headers });
  }

  if (stock.symbol === "AAPL" && mockDevnetEnabled()) {
    if (selling) return mockResponse({ code: "SIDE_NOT_SUPPORTED" }, 400);
    const owner = url.searchParams.get("owner") ?? "";
    if (!amount || !isAddress(owner)) return mockResponse({ code: "QUOTE_NOT_CONFIGURED" }, 503);
    try {
      return await getMockDevnetQuotes(amount, owner);
    } catch {
      return mockResponse({ code: "RPC_UNAVAILABLE" }, 503);
    }
  }

  if (stock.symbol === "AAPL" && mockTradingEnabled()) {
    if (!amount) return mockResponse({ code: "SIDE_NOT_SUPPORTED" }, 400);
    if (Number(amount) < MIN_BUY_ATOMIC) return mockResponse({ code: "INVALID_AMOUNT" }, 400);
    const session = mockLedgerSession(request);
    if (!session) return mockResponse({ code: "QUOTE_NOT_CONFIGURED" }, 503);
    return mockResponse(mockStockQuotes(amount, session.ledger, session.secret), 200, session);
  }

  const service = stockQuoteService(stock.symbol);
  if (!service) return Response.json({ code: "QUOTE_NOT_CONFIGURED" }, { status: 503, headers });

  if (selling && shares) {
    return Response.json(await service.getStockSellQuotes(shares), { headers });
  }
  const data = await service.getStockQuotes(amount ?? "");
  const key = process.env.OPENAI_API_KEY;
  return Response.json(
    key ? { ...data, analysisProof: signAnalysisQuotes(stock.symbol, data, key) } : data,
    { headers },
  );
}
