import { NextResponse, type NextRequest } from "next/server";
import { getEmptyHomeDashboard, getMockHomeDashboard } from "@/mocks/home.mock";
import type { DateRangePreset } from "@/types/home.types";

const VALID_RANGES = new Set<DateRangePreset>(["24h", "7d", "30d", "90d", "1y", "custom"]);

export async function GET(request: NextRequest) {
  if (process.env.USE_MOCK_DATA !== "true") {
    return NextResponse.json(getEmptyHomeDashboard());
  }

  const { searchParams } = request.nextUrl;
  const rawRange = searchParams.get("range") as DateRangePreset | null;
  const range = rawRange && VALID_RANGES.has(rawRange) ? rawRange : "30d";
  const from = searchParams.get("from") ?? undefined;
  const to = searchParams.get("to") ?? undefined;

  return NextResponse.json(getMockHomeDashboard({ range, from, to }));
}
