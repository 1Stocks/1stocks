import { isAddress } from "@solana/kit";
import { mockDevnetEnabled } from "@/server/mock-trading/devnet-config";
import { readMockDevnetHistory } from "@/server/mock-trading/devnet-history";
import { mockResponse } from "@/server/mock-trading/session";

export const runtime = "nodejs";

export async function GET(request: Request) {
  if (!mockDevnetEnabled()) return mockResponse({ code: "NOT_FOUND" }, 404);
  const owner = new URL(request.url).searchParams.get("owner") ?? "";
  if (!isAddress(owner)) return mockResponse({ code: "INVALID_WALLET" }, 400);
  try {
    return mockResponse(await readMockDevnetHistory(owner));
  } catch {
    return mockResponse({ code: "RPC_UNAVAILABLE" }, 503);
  }
}
