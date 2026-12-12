import "server-only";

import { catalog } from "@1stocks/asset-catalog/catalog";
import { unstable_cache } from "next/cache";
import { z } from "zod";
import marketSample from "@/mocks/market-catalog-snapshot.json";
import { mockDevnetEnabled } from "@/server/mock-trading/devnet-config";
import { mockTradingEnabled } from "@/server/mock-trading/session";
import type { MarketPrices } from "@/types/markets.types";

const catalogSymbols = new Set(catalog.map(({ ticker }) => ticker));
const demoUsdIdr = 18_417;
const demoPrices: MarketPrices = Object.fromEntries(
  marketSample.map(({ symbol, usd, previous }) => [
    symbol,
    {
      source: "demo" as const,
      usd,
      idr: Math.round(usd * demoUsdIdr),
      changePct: previous > 0 ? (usd / previous - 1) * 100 : null,
    },
  ]),
);
const value = z.union([z.number(), z.string().trim().min(1)]).transform(Number);
const quote = z.object({
  close: value.pipe(z.number().positive()),
  percent_change: value.pipe(z.number()).optional().catch(undefined),
  timestamp: value.pipe(z.number().int().positive().max(253402300799)),
  last_quote_at: value
    .pipe(z.number().int().positive().max(253402300799))
    .optional()
    .catch(undefined),
});
const dailySeries = z.object({
  values: z.array(
    z.object({
      datetime: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      close: value.pipe(z.number().positive()),
    }),
  ),
});

function licensedFeedEnabled() {
  return (
    process.env.TWELVE_DATA_EXTERNAL_DISPLAY === "true" && Boolean(process.env.TWELVE_DATA_API_KEY)
  );
}

export function prototypeMarketDataEnabled() {
  return mockDevnetEnabled() || mockTradingEnabled();
}

function requestedSymbols() {
  const configured = process.env.MARKET_DATA_SYMBOLS?.trim();
  const symbols = configured ? configured.split(",") : marketSample.map(({ symbol }) => symbol);
  return [...new Set(symbols.map((symbol) => symbol.trim().toUpperCase()))]
    .filter((symbol) => catalogSymbols.has(symbol))
    .sort();
}

const loadMarketPrices = unstable_cache(
  async (symbols: string[]): Promise<MarketPrices> => {
    const entries = [...symbols, "USD/IDR"];
    const url = new URL("https://api.twelvedata.com/quote");
    url.searchParams.set("symbol", entries.join(","));
    url.searchParams.set("eod", "true");
    const response = await fetch(url, {
      cache: "no-store",
      headers: { Authorization: `apikey ${process.env.TWELVE_DATA_API_KEY}` },
      signal: AbortSignal.timeout(5_000),
    });
    if (response.status === 401 || response.status === 403) return {};
    if (!response.ok) throw new Error("Market data feed is unavailable");
    const parsed = z
      .record(z.string(), z.unknown())
      .safeParse(await response.json().catch(() => null));
    if (!parsed.success) throw new Error("Invalid market data response");
    const payload = parsed.data;
    const fx = quote.safeParse(payload["USD/IDR"]);
    const quotes: MarketPrices = {};
    for (const symbol of symbols) {
      const result = quote.safeParse(payload[symbol]);
      if (!result.success) continue;
      const row = result.data;
      quotes[symbol] = {
        usd: row.close,
        idr: fx.success ? Math.round(row.close * fx.data.close) : null,
        changePct: row.percent_change ?? null,
        timestamp: (row.last_quote_at ?? row.timestamp) * 1000,
      };
    }
    if (!Object.keys(quotes).length) throw new Error("Market data feed returned no closing prices");
    return quotes;
  },
  ["market-close-twelve-data"],
  { revalidate: 300 },
);

export async function readMarketPrices(): Promise<MarketPrices> {
  const symbols = requestedSymbols();
  const prices =
    licensedFeedEnabled() && symbols.length
      ? await loadMarketPrices(symbols).catch(() => ({}))
      : {};
  return prototypeMarketDataEnabled() ? { ...demoPrices, ...prices } : prices;
}

const loadMarketTrends = unstable_cache(
  async (symbols: string[]): Promise<Record<string, number[]>> => {
    const url = new URL("https://api.twelvedata.com/time_series");
    url.search = new URLSearchParams({
      symbol: symbols.join(","),
      interval: "1day",
      outputsize: "7",
      order: "asc",
    }).toString();
    const response = await fetch(url, {
      cache: "no-store",
      headers: { Authorization: `apikey ${process.env.TWELVE_DATA_API_KEY}` },
      signal: AbortSignal.timeout(5_000),
    });
    if (response.status === 401 || response.status === 403) return {};
    if (!response.ok) throw new Error("Market history is temporarily unavailable");
    const rows = await response.json();
    const payload = symbols.length === 1 ? { [symbols[0]]: rows } : rows;
    const data = z.record(z.string(), z.unknown()).parse(payload);
    const trends: Record<string, number[]> = {};
    for (const symbol of symbols) {
      const series = dailySeries.safeParse(data[symbol]);
      if (!series.success) continue;
      const closes = new Map(series.data.values.map(({ datetime, close }) => [datetime, close]));
      const ordered = [...closes].sort(([a], [b]) => a.localeCompare(b));
      if (ordered.length > 1) trends[symbol] = ordered.slice(-7).map(([, close]) => close);
    }
    if (!Object.keys(trends).length) throw new Error("Market history returned no chart data");
    return trends;
  },
  ["market-trends-twelve-data"],
  { revalidate: 3_600 },
);

export async function readMarketTrends() {
  const symbols = requestedSymbols();
  return licensedFeedEnabled() && symbols.length ? loadMarketTrends(symbols).catch(() => ({})) : {};
}
