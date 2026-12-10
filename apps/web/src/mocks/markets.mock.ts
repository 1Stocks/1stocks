import { issuers, searchCatalog } from "@1stocks/asset-catalog/catalog";
import { xstocksLogoForProducts } from "@/features/buy-stock/model/stock-logo-url";
import { findSupportedStock } from "@1stocks/asset-catalog/supported-stocks";
import type {
  MarketCategory,
  MarketExchange,
  MarketSortDir,
  MarketSortField,
  MarketStockItem,
  MarketsResponse,
} from "@/types/markets.types";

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

function inferMeta(ticker: string, index: number): StockMeta {
  const known = STOCK_METADATA[ticker.toUpperCase()];
  if (known) return known;

  const categories: Exclude<MarketCategory, "all">[] = [
    "tech",
    "communication",
    "consumer",
    "finance",
  ];
  const category = categories[index % categories.length];
  const exchange = index % 3 === 0 ? "NYSE" : "NASDAQ";
  const cap = Math.max(45, 420 - index * 14);
  return {
    category,
    exchange,
    marketCapLabel: `$${cap.toFixed(1).replace(".", ",")} M`,
    marketCapUsdBillions: cap,
  };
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
}): MarketsResponse {
  const query = (params?.q ?? "").trim().slice(0, 80);
  const category = params?.category ?? "all";
  const exchange = params?.exchange ?? "all";
  const sort = params?.sort ?? "marketCap";
  const dir = params?.dir ?? "desc";
  const pageSize = Math.min(50, Math.max(1, params?.pageSize ?? 8));

  const catalogResults = searchCatalog(query);
  const allEnriched: MarketStockItem[] = catalogResults.map((stock, idx) => {
    const supported = findSupportedStock(stock.ticker);
    const available = supported?.catalogId === stock.id;
    const href = `/stocks/${stock.ticker.toLowerCase()}`;
    const meta = inferMeta(stock.ticker, idx);
    const issuerNames = [...new Set(stock.products.map((p) => issuers[p.issuer].name))];

    return {
      id: stock.id,
      ticker: stock.ticker,
      name: stock.name,
      logoUrl: xstocksLogoForProducts(stock.products),
      exchange: meta.exchange,
      category: meta.category,
      available,
      href,
      priceIdr: meta.priceIdr ?? null,
      priceUsd: meta.priceUsd ?? null,
      change24hPct: meta.change24hPct ?? null,
      marketCapLabel: meta.marketCapLabel,
      marketCapUsdBillions: meta.marketCapUsdBillions,
      sparkline: meta.sparkline ?? [],
      issuers: issuerNames,
    };
  });

  const exchangeFiltered =
    exchange === "all" ? allEnriched : allEnriched.filter((item) => item.exchange === exchange);

  const countsByCategory: Record<MarketCategory, number> = {
    all: exchangeFiltered.length,
    tech: exchangeFiltered.filter((i) => i.category === "tech").length,
    communication: exchangeFiltered.filter((i) => i.category === "communication").length,
    consumer: exchangeFiltered.filter((i) => i.category === "consumer").length,
    finance: exchangeFiltered.filter((i) => i.category === "finance").length,
  };

  const filtered =
    category === "all"
      ? exchangeFiltered
      : exchangeFiltered.filter((item) => item.category === category);

  const sorted = [...filtered].sort((a, b) => {
    if (a.available !== b.available) return a.available ? -1 : 1;
    const mult = dir === "asc" ? 1 : -1;
    switch (sort) {
      case "name":
        return mult * a.name.localeCompare(b.name);
      case "price":
        return mult * ((a.priceIdr ?? -1) - (b.priceIdr ?? -1));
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
