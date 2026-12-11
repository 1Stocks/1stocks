import "server-only";
import { findSupportedStock } from "@1stocks/asset-catalog/supported-stocks";
import { explainIssuers, readIdrxAmount } from "@1stocks/core";
import { createPrivySessionVerifier } from "@/server/privy-session";
import { mockDevnetEnabled } from "@/server/mock-trading/devnet-config";
import { mockTradingEnabled } from "@/server/mock-trading/session";
import { readAnalysisBody, readAnalysisQuotes } from "@/server/quote-analysis-proof";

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
  if (!key || !verifySession || mockDevnetEnabled() || mockTradingEnabled())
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
  const body = await readAnalysisBody(request).catch(() => null);
  const snapshot = readAnalysisQuotes(stock.symbol, body, amount, key);
  if (!snapshot)
    return Response.json({ status: "INVALID_QUOTE_EVIDENCE" }, { status: 400, headers });

  const now = Date.now();
  if (now - budget.started >= 60_000) budget = { started: now, used: 0 };
  if (budget.used >= 4) return Response.json({ status: "RATE_LIMITED" }, { status: 429, headers });
  budget.used++;
  // TODO: The active locale is not yet passed into the model prompt.
  const result = await explainIssuers(
    snapshot,
    key,
    process.env.OPENAI_ISSUER_MODEL || "gpt-4.1-mini",
  );
  const status = result.status === "OK" ? 200 : result.status === "RATE_LIMITED" ? 429 : 503;
  return Response.json(result, { status, headers });
}
