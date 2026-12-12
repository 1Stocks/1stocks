import type { TradeSide } from "@1stocks/shared";
import { fetchJson } from "@/lib/http-client";
import type { MockOrderReceipt, MockPortfolio } from "@/types/mock-trading.types";
import endpoint from "./endpoint.constant";

export async function requestMockPortfolio(signal: AbortSignal): Promise<MockPortfolio> {
  const read = () => fetchJson<MockPortfolio>(`${endpoint.MOCK_TRADING}/portfolio`, { signal });
  return navigator.locks?.request("1stocks-mock-ledger", { signal }, read) ?? read();
}

export async function requestMockOrder(
  quoteId: string,
  side: TradeSide,
  signal: AbortSignal,
): Promise<MockOrderReceipt> {
  const place = () =>
    fetchJson<MockOrderReceipt>(`${endpoint.MOCK_TRADING}/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quoteId, side }),
      signal,
    });
  // Cookie storage uses the latest browser cookie when the write starts.
  return navigator.locks?.request("1stocks-mock-ledger", { signal }, place) ?? place();
}
