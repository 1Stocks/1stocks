import "server-only";

import { buildTradingProfile } from "@/server/trading-profile";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const headers = { "Cache-Control": "no-store" };

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ symbol: string }> },
): Promise<Response> {
  const { symbol } = await params;
  const profile = buildTradingProfile(symbol);
  if (!profile) return Response.json({ error: "unknown-symbol" }, { status: 404, headers });
  return Response.json(profile, { headers });
}
