export const MARKET_CATEGORIES = [
  "all",
  "tech",
  "communication",
  "consumer",
  "finance",
  "health",
  "energy",
  "industry",
  "other",
] as const;
export type MarketCategory = (typeof MARKET_CATEGORIES)[number];

export type MarketExchange = "all" | "NASDAQ" | "NYSE";

export type MarketSortField = "name" | "price" | "change" | "marketCap";

export type MarketSortDir = "asc" | "desc";

export type MarketPrice = {
  usd: number;
  idr: number | null;
  changePct: number | null;
} & ({ source: "demo" } | { source?: "twelve-data"; timestamp: number });

export type MarketPrices = Record<string, MarketPrice>;

export type MarketStockItem = {
  id: string;
  ticker: string;
  name: string;
  logoUrl: string | null;
  exchange: "NASDAQ" | "NYSE";
  category: Exclude<MarketCategory, "all">;
  available: boolean;
  demo: boolean;
  href: string;
  priceIdr: number | null;
  priceUsd: number | null;
  change24hPct: number | null;
  marketCapLabel: string;
  marketCapUsdBillions: number;
  sparkline: number[];
  sparklineSource?: "twelve-data" | "prototype";
  issuers: string[];
};

export type MarketsResponse = {
  items: MarketStockItem[];
  total: number;
  page: number;
  pageSize: number;
  countsByCategory: Record<MarketCategory, number>;
};
