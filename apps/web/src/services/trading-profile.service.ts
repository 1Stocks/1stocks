import { fetchJson } from "@/lib/http-client";
import type { TradingProfile } from "@/types/trading-profile.types";
import endpoint from "./endpoint.constant";

export function requestTradingProfile(symbol: string, owner?: string) {
  const query = owner ? `?${new URLSearchParams({ owner })}` : "";
  return fetchJson<TradingProfile>(
    `${endpoint.STOCKS}/${encodeURIComponent(symbol)}/profile${query}`,
    {
      cache: "no-store",
    },
  );
}
