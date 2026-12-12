import { createHmac, timingSafeEqual } from "node:crypto";
import type { StockQuotesResponse } from "@1stocks/shared";
import type { MockBuyQuotes } from "@/types/quote.types";

export function signAnalysisQuotes(symbol: string, quotes: object, key: string): string {
  return createHmac("sha256", key)
    .update("1stocks:issuer-analysis:v1\n")
    .update(symbol)
    .update("\n")
    .update(JSON.stringify(quotes))
    .digest("base64url");
}

export function readAnalysisQuotes(
  symbol: string,
  value: unknown,
  amount: string,
  key: string,
): StockQuotesResponse | MockBuyQuotes | null {
  if (typeof value !== "object" || value === null || !("analysisProof" in value)) return null;
  const { analysisProof, ...quotes } = value;
  if (
    typeof analysisProof !== "string" ||
    !/^[\w-]{43}$/.test(analysisProof) ||
    !timingSafeEqual(
      Buffer.from(analysisProof),
      Buffer.from(signAnalysisQuotes(symbol, quotes, key)),
    )
  ) {
    return null;
  }
  // Only the server signs quote responses.
  const snapshot = quotes as unknown as StockQuotesResponse | MockBuyQuotes;
  return snapshot.side === "buy" && snapshot.input.amountAtomic === amount ? snapshot : null;
}

export async function readAnalysisBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder();
  let length = 0;
  let body = "";
  for (;;) {
    const chunk = await reader.read();
    if (chunk.done) break;
    length += chunk.value.byteLength;
    if (length > 64 * 1024) {
      await reader.cancel();
      return null;
    }
    body += decoder.decode(chunk.value, { stream: true });
  }
  return JSON.parse(body + decoder.decode()) as unknown;
}
