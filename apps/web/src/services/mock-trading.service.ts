import { fetchJson } from "@/lib/http-client";
import type { MockOrderReceipt } from "@/types/mock-trading.types";
import endpoint from "./endpoint.constant";

export function requestMockOrder(quoteId: string, signal: AbortSignal) {
  const place = () =>
    fetchJson<MockOrderReceipt>(`${endpoint.MOCK_TRADING}/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quoteId, side: "buy" }),
      signal,
    });
  // Cookie storage uses the latest browser cookie when the write starts.
  return navigator.locks?.request("1stocks-mock-ledger", { signal }, place) ?? place();
}
