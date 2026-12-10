export type MarketCategory = "all" | "tech" | "communication" | "consumer" | "finance";

export type MarketExchange = "all" | "NASDAQ" | "NYSE";

export type MarketSortField = "name" | "price" | "change" | "marketCap";

export type MarketSortDir = "asc" | "desc";

export type MarketStockItem = {
  id: string;
  ticker: string;
  name: string;
  logoUrl: string | null;
  exchange: "NASDAQ" | "NYSE";
  category: Exclude<MarketCategory, "all">;
  available: boolean;
  href: string;
  priceIdr: number | null;
  priceUsd: number | null;
  change24hPct: number | null;
  marketCapLabel: string;
  marketCapUsdBillions: number;
  sparkline: number[];
  issuers: string[];
};

export type MarketsResponse = {
  items: MarketStockItem[];
  total: number;
  page: number;
  pageSize: number;
  countsByCategory: Record<MarketCategory, number>;
};
