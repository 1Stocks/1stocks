import { NextResponse, type NextRequest } from "next/server";
import { getMockMarkets } from "@/mocks/markets.mock";
import type {
  MarketCategory,
  MarketExchange,
  MarketSortDir,
  MarketSortField,
} from "@/types/markets.types";

const VALID_CATEGORIES = new Set<MarketCategory>([
  "all",
  "tech",
  "communication",
  "consumer",
  "finance",
]);
const VALID_EXCHANGES = new Set<MarketExchange>(["all", "NASDAQ", "NYSE"]);
const VALID_SORTS = new Set<MarketSortField>(["name", "price", "change", "marketCap"]);

export async function GET(request: NextRequest) {
  if (process.env.USE_MOCK_DATA !== "true") {
    return NextResponse.json(
      { code: "NOT_IMPLEMENTED", message: "Markets API backend is not configured yet." },
      { status: 501 },
    );
  }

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

  return NextResponse.json(
    getMockMarkets({ q, category, exchange, sort, dir, page, pageSize }),
  );
}
