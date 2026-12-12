import { isAddress } from "@solana/kit";
import { readIdrxAmount } from "@1stocks/core";
import { MAX_SPL_TOKEN_AMOUNT } from "@/lib/solana/mock-devnet-buy";
import { createPrivySessionVerifier } from "@/server/privy-session";
import { prepareDemoBuy } from "@/server/devnet-buy";

export const runtime = "nodejs";
const appId = process.env.NEXT_PUBLIC_PRIVY_APP_ID ?? "";
const verify = /^[a-z0-9]{25}$/i.test(appId) ? createPrivySessionVerifier(appId) : null;

export async function POST(request: Request) {
  if (request.headers.get("sec-fetch-site") !== "same-origin")
    return new Response(null, { status: 403 });
  if (!verify || !process.env.SOLANA_DEMO_INVENTORY_ADDRESS)
    return Response.json({ code: "NOT_CONFIGURED" }, { status: 503 });
  const session = await verify(request.headers.get("authorization"));
  if (session !== "OK")
    return new Response(null, { status: session === "UNAUTHORIZED" ? 401 : 503 });
  const p = new URL(request.url).searchParams;
  const buyer = p.get("buyer") ?? "";
  const token = p.get("token");
  const amount = readIdrxAmount(p.get("amount"));
  const id = p.get("quoteId");
  const output = p.get("output") ?? "";
  if (
    !isAddress(buyer) ||
    (token !== "AAPLx" && token !== "AAPLon") ||
    !amount ||
    !id ||
    id.length > 256 ||
    !/^[1-9]\d{0,19}$/.test(output) ||
    BigInt(output) > MAX_SPL_TOKEN_AMOUNT
  )
    return Response.json({ code: "INVALID_ORDER" }, { status: 400 });
  try {
    return await prepareDemoBuy(buyer, amount, token, id, output);
  } catch {
    return Response.json({ code: "RPC_UNAVAILABLE" }, { status: 503 });
  }
}
