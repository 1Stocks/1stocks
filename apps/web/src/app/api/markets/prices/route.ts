import { readMarketPrices } from "@/server/market-prices";

export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json(await readMarketPrices(), { headers: { "Cache-Control": "no-store" } });
}
