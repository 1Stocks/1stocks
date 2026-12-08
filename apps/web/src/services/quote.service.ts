import type { StockQuotesResponse } from "@1stocks/shared";
import { fetchJson, HttpError } from "@/lib/http-client";
import type { QuoteProblem } from "@/types/quote.types";
import endpoint from "./endpoint.constant";

const QUOTE_TIMEOUT_MS = 12_000;

export class QuoteRequestError extends Error {
  readonly code: QuoteProblem;

  constructor(code: QuoteProblem) {
    super(code);
    this.name = "QuoteRequestError";
    this.code = code;
  }
}

export function isQuoteAbort(error: unknown) {
  return error instanceof Error && error.name === "AbortError";
}

function isTimeout(error: unknown) {
  return error instanceof Error && error.name === "TimeoutError";
}

function problemCode(error: HttpError): QuoteProblem {
  switch (error.code) {
    case "QUOTE_NOT_CONFIGURED":
    case "INVALID_AMOUNT":
      return error.code;
    default:
      return error.status === 429 ? "RATE_LIMITED" : "UPSTREAM_ERROR";
  }
}

export async function requestQuotes({
  symbol,
  side = "buy",
  amountIdrx,
  amountShares,
  signal,
}: {
  symbol: string;
  side?: "buy" | "sell";
  amountIdrx?: string;
  amountShares?: string;
  signal?: AbortSignal;
}) {
  const query = new URLSearchParams(
    side === "sell"
      ? { side: "sell", amountShares: amountShares ?? "" }
      : { amountIdrx: amountIdrx ?? "" },
  );
  try {
    return await fetchJson<StockQuotesResponse>(`${endpoint.QUOTES}/${symbol}?${query}`, {
      signal,
      cache: "no-store",
      timeoutMs: QUOTE_TIMEOUT_MS,
    });
  } catch (error) {
    if (isQuoteAbort(error)) throw error;
    if (error instanceof HttpError) throw new QuoteRequestError(problemCode(error));
    if (isTimeout(error)) throw new QuoteRequestError("TIMEOUT");
    throw new QuoteRequestError("LOAD_FAILED");
  }
}
