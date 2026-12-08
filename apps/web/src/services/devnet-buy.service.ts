import { fetchJson } from "@/lib/http-client";
import type { DemoBuyQuote } from "@/types/devnet-buy";
import endpoint from "./endpoint.constant";

export function prepareDemoBuy(
  params: { buyer: string; token: string; amount: string; quoteId: string; output: string },
  accessToken: string,
) {
  return fetchJson<DemoBuyQuote>(`${endpoint.WALLET}/devnet-buy?${new URLSearchParams(params)}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
    timeoutMs: 20000,
  });
}
