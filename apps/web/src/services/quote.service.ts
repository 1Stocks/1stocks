import { fetchJson, HttpError } from "@/lib/http-client";
import type { QuoteProblem, TradingQuotes } from "@/types/quote.types";
import endpoint from "./endpoint.constant";

const QUOTE_TIMEOUT_MS = 12_000;
const SALE_QUOTE_TIMEOUT_MS = 20_000;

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
    case "NO_ROUTE":
    case "SELL_POSITION_LIMIT":
    case "SELL_TOO_SMALL":
    case "SELL_RESERVE_LOW":
    case "RPC_UNAVAILABLE":
    case "QUOTE_NOT_CONFIGURED":
    case "SIDE_NOT_SUPPORTED":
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
  owner,
  signal,
}: {
  symbol: string;
  side?: "buy" | "sell";
  amountIdrx?: string;
  amountShares?: string;
  owner?: string;
  signal?: AbortSignal;
}) {
  const query = new URLSearchParams(
    side === "sell"
      ? { side: "sell", amountShares: amountShares ?? "" }
      : { amountIdrx: amountIdrx ?? "" },
  );
  if (owner) query.set("owner", owner);
  try {
    return await fetchJson<TradingQuotes>(`${endpoint.QUOTES}/${symbol}?${query}`, {
      signal,
      cache: "no-store",
      timeoutMs: side === "sell" ? SALE_QUOTE_TIMEOUT_MS : QUOTE_TIMEOUT_MS,
    });
  } catch (error) {
    if (isQuoteAbort(error)) throw error;
    if (error instanceof HttpError) throw new QuoteRequestError(problemCode(error));
    if (isTimeout(error)) throw new QuoteRequestError("TIMEOUT");
    throw new QuoteRequestError("LOAD_FAILED");
  }
}
