import "server-only";
import { findSupportedStock } from "@1stocks/asset-catalog/supported-stocks";
import { readIdrxAmount, readShareAmount } from "@1stocks/core";

import { stockQuoteService } from "@/server/stock-quotes";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const headers = { "Cache-Control": "no-store" };

export async function GET(
  request: Request,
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

  const service = stockQuoteService(stock.symbol);
  if (!service) return Response.json({ code: "QUOTE_NOT_CONFIGURED" }, { status: 503, headers });

  if (selling && shares) {
    return Response.json(await service.getStockSellQuotes(shares), { headers });
  }
  return Response.json(await service.getStockQuotes(amount ?? ""), { headers });
}
