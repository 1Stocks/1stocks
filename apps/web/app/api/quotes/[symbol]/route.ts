import "server-only";
import { findSupportedStock } from "@1stocks/asset-catalog/supported-stocks";
import { readIdrxAmount } from "@1stocks/core";

import { stockQuoteService } from "../../../_server/stock-quotes";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const headers = { "Cache-Control": "no-store" };

export async function GET(request: Request, { params }: { params: Promise<{ symbol: string }> }): Promise<Response> {
  const { symbol } = await params;
  const stock = findSupportedStock(symbol);
  if (!stock) return Response.json({ error: "unsupported-symbol" }, { status: 404, headers });

  const amount = readIdrxAmount(new URL(request.url).searchParams.get("amountIdrx"));
  if (!amount) {
    return Response.json({ code: "INVALID_AMOUNT" }, { status: 400, headers });
  }

  const service = stockQuoteService(stock.symbol);
  if (!service) return Response.json({ code: "QUOTE_NOT_CONFIGURED" }, { status: 503, headers });

  return Response.json(await service.getStockQuotes(amount), { headers });
}
