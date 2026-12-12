"use client";

import { useQuery } from "@tanstack/react-query";
import { getMarketPrices } from "@/services/markets.service";

const demoIntervalMs = 4_000;
const demoMoves = [0, 3, -1, 7, 4, -2, 2, -4, 1];

export function useMarketPrices() {
  const { data } = useQuery({
    queryKey: ["market-prices"],
    queryFn: ({ signal }) => getMarketPrices(signal),
    staleTime: 60_000,
    refetchInterval: 60_000,
  });
  const { data: tick = 0 } = useQuery({
    queryKey: ["market-demo-tick"],
    queryFn: () =>
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 0
        : Math.floor(Date.now() / demoIntervalMs),
    enabled: Object.values(data ?? {}).some(({ source }) => source === "demo"),
    refetchInterval: demoIntervalMs,
  });

  return (symbol: string) => {
    const price = data && Object.hasOwn(data, symbol) ? data[symbol] : null;
    if (price?.source !== "demo" || !tick) return price;

    const phase = (tick + symbol.charCodeAt(0) + symbol.length) % demoMoves.length;
    const factor = 1 + demoMoves[phase] / 10_000;
    return {
      ...price,
      usd: price.usd * factor,
      idr: price.idr === null ? null : Math.round(price.idr * factor),
      changePct: price.changePct === null ? null : (1 + price.changePct / 100) * factor * 100 - 100,
    };
  };
}
