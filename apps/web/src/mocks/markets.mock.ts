import { issuers, searchCatalog } from "@1stocks/asset-catalog/catalog";
import { xstocksLogoForProducts } from "@/features/buy-stock/model/stock-logo-url";
import { findSupportedStock } from "@1stocks/asset-catalog/supported-stocks";
import {
  type MarketCategory,
  type MarketExchange,
  type MarketPrices,
  type MarketSortDir,
  type MarketSortField,
  type MarketStockItem,
  type MarketsResponse,
} from "@/types/markets.types";
import snapshot from "./market-catalog-snapshot.json";

type StockMeta = {
  category: Exclude<MarketCategory, "all">;
  exchange: "NASDAQ" | "NYSE";
  marketCapLabel: string;
  marketCapUsdBillions: number;
  priceIdr?: number;
  priceUsd?: number;
  change24hPct?: number;
  sparkline?: number[];
};

const STOCK_METADATA: Record<string, StockMeta> = {
  AAPL: {
    category: "tech",
    exchange: "NASDAQ",
    marketCapLabel: "$5,24 T",
    marketCapUsdBillions: 5240,
    priceIdr: 5_857_470,
    priceUsd: 351.8,
    change24hPct: 0.91,
    sparkline: [
      345.2, 346.1, 344.8, 347.0, 346.5, 348.2, 347.9, 349.1, 348.6, 350.4, 349.8, 351.1, 350.5,
      351.8,
    ],
  },
  TSLA: {
    category: "consumer",
    exchange: "NASDAQ",
    marketCapLabel: "$1,2 T",
    marketCapUsdBillions: 1200,
  },
  NVDA: {
    category: "tech",
    exchange: "NASDAQ",
    marketCapLabel: "$3,57 T",
    marketCapUsdBillions: 3570,
  },
  MSFT: {
    category: "tech",
    exchange: "NASDAQ",
    marketCapLabel: "$3,7 T",
    marketCapUsdBillions: 3700,
  },
  GOOGL: {
    category: "communication",
    exchange: "NASDAQ",
    marketCapLabel: "$3,33 T",
    marketCapUsdBillions: 3330,
  },
  AMZN: {
    category: "consumer",
    exchange: "NASDAQ",
    marketCapLabel: "$2,73 T",
    marketCapUsdBillions: 2730,
  },
  META: {
    category: "communication",
    exchange: "NASDAQ",
    marketCapLabel: "$1,87 T",
    marketCapUsdBillions: 1870,
  },
  NFLX: {
    category: "communication",
    exchange: "NASDAQ",
    marketCapLabel: "$492,5 M",
    marketCapUsdBillions: 492.5,
  },
  SPY: {
    category: "finance",
    exchange: "NYSE",
    marketCapLabel: "$632,1 M",
    marketCapUsdBillions: 632.1,
  },
  JPM: {
    category: "finance",
    exchange: "NYSE",
    marketCapLabel: "$695,4 M",
    marketCapUsdBillions: 695.4,
  },
  V: {
    category: "finance",
    exchange: "NYSE",
    marketCapLabel: "$612,8 M",
    marketCapUsdBillions: 612.8,
  },
  BRK: {
    category: "finance",
    exchange: "NYSE",
    marketCapLabel: "$1,01 T",
    marketCapUsdBillions: 1010,
  },
};

const sectors: Record<string, Exclude<MarketCategory, "all">> = {
  tech: "tech",
  comm: "communication",
  cons: "consumer",
  fin: "finance",
  health: "health",
  energy: "energy",
  indus: "industry",
};
const catalogSnapshot = new Map(snapshot.map((stock) => [stock.symbol, stock]));

function marketListMeta(ticker: string, index: number): StockMeta {
  const known = STOCK_METADATA[ticker.toUpperCase()];
  const reference = catalogSnapshot.get(ticker.toUpperCase());
  const cap = reference?.cap ?? known?.marketCapUsdBillions ?? 0;
  return {
    category: (reference && sectors[reference.sector]) ?? known?.category ?? "other",
    exchange:
      reference?.exchange === "NYSE" || reference?.exchange === "NASDAQ"
        ? reference.exchange
        : (known?.exchange ?? (index % 3 === 0 ? "NYSE" : "NASDAQ")),
    marketCapLabel:
      cap >= 1000
        ? `$${(cap / 1000).toFixed(2).replace(".", ",")} T`
        : cap > 0
          ? `$${cap.toFixed(1).replace(".", ",")} M`
          : "—",
    marketCapUsdBillions: cap,
  };
}

export function stockMarketExchange(ticker: string): Exclude<MarketExchange, "all"> | null {
  const key = ticker.toUpperCase();
  const exchange = catalogSnapshot.get(key)?.exchange;
  if (exchange === "NASDAQ" || exchange === "NYSE") return exchange;
  return STOCK_METADATA[key]?.exchange ?? null;
}

export function stockMarketMeta(ticker: string): StockMeta | null {
  return STOCK_METADATA[ticker.toUpperCase()] ?? null;
}

export function getMockMarkets(params?: {
  q?: string;
  category?: MarketCategory;
  exchange?: MarketExchange;
  sort?: MarketSortField;
  dir?: MarketSortDir;
  page?: number;
  pageSize?: number;
  quotes?: MarketPrices;
  trends?: Record<string, number[]>;
  demoTrend?: boolean;
}): MarketsResponse {
  const query = (params?.q ?? "").trim().slice(0, 80);
  const category = params?.category ?? "all";
  const exchange = params?.exchange ?? "all";
  const sort = params?.sort ?? "marketCap";
  const dir = params?.dir ?? "desc";
  const pageSize = Math.min(50, Math.max(1, params?.pageSize ?? 8));

  const catalogResults = searchCatalog(query);
  const matches = query.toLowerCase();
  const catalogByTicker = new Map(catalogResults.map((stock) => [stock.ticker, stock]));
  const tickers = new Set([
    ...snapshot
      .filter(({ symbol, name }) => `${symbol} ${name}`.toLowerCase().includes(matches))
      .map(({ symbol }) => symbol),
    ...catalogResults
      .filter(({ ticker }) => query || catalogSnapshot.has(ticker))
      .map(({ ticker }) => ticker),
  ]);
  const allEnriched: MarketStockItem[] = [...tickers].map((ticker, idx) => {
    const stock = catalogByTicker.get(ticker);
    const sample = catalogSnapshot.get(ticker);
    const supported = findSupportedStock(ticker);
    const demo = Boolean(sample && !supported);
    const meta = marketListMeta(ticker, idx);
    const price = params?.quotes?.[ticker];
    const trend = params?.trends?.[ticker];
    const issuerNames = stock
      ? [...new Set(stock.products.map((product) => issuers[product.issuer].name))]
      : [];

    return {
      id: stock?.id ?? ticker,
      ticker,
      name: stock?.name ?? sample?.name ?? ticker,
      exchange: meta.exchange,
      category: meta.category,
      available: Boolean(supported || demo),
      demo,
      logoUrl: stock ? xstocksLogoForProducts(stock.products) : null,
      href: `/stocks/${ticker.toLowerCase()}`,
      priceIdr: price?.idr ?? null,
      priceUsd: price?.usd ?? null,
      change24hPct: price?.changePct ?? null,
      marketCapLabel: meta.marketCapLabel,
      marketCapUsdBillions: meta.marketCapUsdBillions,
      sparkline: trend ?? (params?.demoTrend ? (sample?.prices.slice(-7) ?? []) : []),
      sparklineSource: trend
        ? "twelve-data"
        : params?.demoTrend && sample
          ? "prototype"
          : undefined,
      issuers: issuerNames,
    };
  });

  const exchangeFiltered =
    exchange === "all" ? allEnriched : allEnriched.filter((item) => item.exchange === exchange);

  const countsByCategory: Record<MarketCategory, number> = {
    all: exchangeFiltered.length,
    tech: 0,
    communication: 0,
    consumer: 0,
    finance: 0,
    health: 0,
    energy: 0,
    industry: 0,
    other: 0,
  };
  for (const { category } of exchangeFiltered) countsByCategory[category]++;

  const filtered =
    category === "all"
      ? exchangeFiltered
      : exchangeFiltered.filter((item) => item.category === category);

  const sorted = [...filtered].sort((a, b) => {
    const mult = dir === "asc" ? 1 : -1;
    switch (sort) {
      case "name":
        return mult * a.name.localeCompare(b.name);
      case "price":
        return mult * ((a.priceUsd ?? -1) - (b.priceUsd ?? -1));
      case "change":
        return mult * ((a.change24hPct ?? -999) - (b.change24hPct ?? -999));
      case "marketCap":
      default:
        return mult * (a.marketCapUsdBillions - b.marketCapUsdBillions);
    }
  });

  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(totalPages, Math.max(1, params?.page ?? 1));
  const items = sorted.slice((page - 1) * pageSize, page * pageSize);

  return {
    items,
    total,
    page,
    pageSize,
    countsByCategory,
  };
}
