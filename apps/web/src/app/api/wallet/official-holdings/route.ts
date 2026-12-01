import "server-only";
import { findSupportedStock } from "@1stocks/asset-catalog/supported-stocks";
import { readOfficialHoldings, SolanaBalanceRateLimit } from "@1stocks/core";
import { type Address, isAddress } from "@solana/kit";
import { unstable_cache } from "next/cache";

export const runtime = "nodejs";

const headers = { "Cache-Control": "no-store" };

export async function GET(request: Request) {
  const url = new URL(request.url);
  const stock = findSupportedStock(url.searchParams.get("symbol") ?? "");
  if (!stock) return Response.json({ error: "unsupported-symbol" }, { status: 404, headers });

  const wallet = url.searchParams.get("address");
  if (!wallet || !isAddress(wallet)) {
    return Response.json({ code: "INVALID_ADDRESS" }, { status: 400, headers });
  }

  const cachedHoldings = unstable_cache(
    (owner: Address) => readOfficialHoldings({ symbol: stock.symbol, owner }),
    ["official-holdings", stock.symbol],
    { revalidate: 20 },
  );

  try {
    return Response.json(
      { cluster: "mainnet-beta", holdings: await cachedHoldings(wallet) },
      { headers },
    );
  } catch (error) {
    if (error instanceof SolanaBalanceRateLimit) {
      return Response.json(
        { code: "RATE_LIMITED" },
        {
          status: 429,
          headers: { ...headers, "Retry-After": "20" },
        },
      );
    }
    return Response.json({ code: "HOLDINGS_UNAVAILABLE" }, { status: 502, headers });
  }
}
