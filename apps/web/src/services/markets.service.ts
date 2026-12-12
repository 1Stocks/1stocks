import { fetchJson } from "@/lib/http-client";
import type {
  MarketCategory,
  MarketPrices,
  MarketExchange,
  MarketSortDir,
  MarketSortField,
  MarketsResponse,
} from "@/types/markets.types";
import endpoint from "./endpoint.constant";

export async function getMarkets({
  q = "",
  category = "all",
  exchange = "all",
  sort = "marketCap",
  dir = "desc",
  page = 1,
  pageSize = 8,
  signal,
}: {
  q?: string;
  category?: MarketCategory;
  exchange?: MarketExchange;
  sort?: MarketSortField;
  dir?: MarketSortDir;
  page?: number;
  pageSize?: number;
  signal?: AbortSignal;
}) {
  const params = new URLSearchParams({
    category,
    exchange,
    sort,
    dir,
    page: String(page),
    pageSize: String(pageSize),
  });
  if (q.trim()) params.set("q", q.trim());

  return fetchJson<MarketsResponse>(`${endpoint.MARKETS}?${params}`, {
    signal,
    cache: "no-store",
    timeoutMs: 8_000,
  });
}
export function getMarketPrices(signal?: AbortSignal) {
  return fetchJson<MarketPrices>(`${endpoint.MARKETS}/prices`, { signal, cache: "no-store" });
}
