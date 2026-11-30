import "server-only";
import { findSupportedStock } from "@1stocks/asset-catalog/supported-stocks";
import { explainIssuers, readIdrxAmount } from "@1stocks/core";
import { stockQuoteService } from "@/server/stock-quotes";
import { createPrivySessionVerifier } from "@/server/privy-session";

export const runtime = "nodejs";
const headers = { "Cache-Control": "no-store" };
const appId = process.env.NEXT_PUBLIC_PRIVY_APP_ID || "";
const verifySession = /^[a-z0-9]{25}$/i.test(appId) ? createPrivySessionVerifier(appId) : null;
let budget = { started: 0, used: 0 };

export async function POST(request: Request, { params }: { params: Promise<{ symbol: string }> }) {
  const { symbol } = await params;
  const stock = findSupportedStock(symbol);
  if (!stock) return Response.json({ error: "unsupported-symbol" }, { status: 404, headers });
  const amount = readIdrxAmount(new URL(request.url).searchParams.get("amountIdrx"));
  if (!amount) return Response.json({ status: "INVALID_AMOUNT" }, { status: 400, headers });
  const key = process.env.OPENAI_API_KEY || undefined;
  const service = stockQuoteService(stock.symbol);
  if (!key || !service || !verifySession)
    return Response.json({ status: "NOT_CONFIGURED" }, { status: 503, headers });
  if (request.headers.get("sec-fetch-site") !== "same-origin") {
    return Response.json({ status: "FORBIDDEN" }, { status: 403, headers });
  }
  const session = await verifySession(request.headers.get("authorization"));
  if (session !== "OK") {
    return Response.json(
      { status: session },
      { status: session === "UNAUTHORIZED" ? 401 : 503, headers },
    );
  }

  const now = Date.now();
  if (now - budget.started >= 60_000) budget = { started: now, used: 0 };
  if (budget.used >= 4) return Response.json({ status: "RATE_LIMITED" }, { status: 429, headers });
  budget.used++;
  // TODO: The active locale is not yet passed into the model prompt.
  const result = await explainIssuers(
    await service.getStockQuotes(amount),
    key,
    process.env.OPENAI_ISSUER_MODEL || "gpt-4.1-mini",
  );
  return Response.json(result, { headers });
}
