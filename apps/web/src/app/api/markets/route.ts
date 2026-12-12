import { NextResponse, type NextRequest } from "next/server";
import { getMockMarkets } from "@/mocks/markets.mock";
import { readMarketPrices, readMarketTrends } from "@/server/market-prices";
import { mockDevnetEnabled } from "@/server/mock-trading/devnet-config";
import {
  MARKET_CATEGORIES,
  type MarketCategory,
  type MarketExchange,
  type MarketSortDir,
  type MarketSortField,
} from "@/types/markets.types";

const VALID_CATEGORIES = new Set<MarketCategory>(MARKET_CATEGORIES);
const VALID_EXCHANGES = new Set<MarketExchange>(["all", "NASDAQ", "NYSE"]);
const VALID_SORTS = new Set<MarketSortField>(["name", "price", "change", "marketCap"]);

export async function GET(request: NextRequest) {
  // The list is the local asset catalog. Search stays available when the demo mock flag is off.
  const { searchParams } = request.nextUrl;
  const q = searchParams.get("q") ?? "";
  const rawCat = searchParams.get("category") as MarketCategory | null;
  const category = rawCat && VALID_CATEGORIES.has(rawCat) ? rawCat : "all";
  const rawEx = searchParams.get("exchange") as MarketExchange | null;
  const exchange = rawEx && VALID_EXCHANGES.has(rawEx) ? rawEx : "all";
  const rawSort = searchParams.get("sort") as MarketSortField | null;
  const sort = rawSort && VALID_SORTS.has(rawSort) ? rawSort : "marketCap";
  const dir: MarketSortDir = searchParams.get("dir") === "asc" ? "asc" : "desc";
  const page = Number.parseInt(searchParams.get("page") ?? "1", 10) || 1;
  const pageSize = Number.parseInt(searchParams.get("pageSize") ?? "8", 10) || 8;

  const [quotes, trends] = await Promise.all([
    sort === "price" || sort === "change" ? readMarketPrices() : undefined,
    readMarketTrends(),
  ]);
  return NextResponse.json(
    getMockMarkets({
      q,
      category,
      exchange,
      sort,
      dir,
      page,
      pageSize,
      quotes,
      trends,
      demoTrend: mockDevnetEnabled(),
    }),
  );
}
