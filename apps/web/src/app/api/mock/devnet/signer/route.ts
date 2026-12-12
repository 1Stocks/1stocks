import { isAddress } from "@solana/kit";
import { mockResponse } from "@/server/mock-trading/session";
import {
  delegatedDevnetEnabled,
  DevnetSignerError,
  isDevnetSignerAuthorized,
} from "@/server/privy-devnet-signer";

export const runtime = "nodejs";

export async function GET(request: Request) {
  if (!delegatedDevnetEnabled()) return mockResponse({ code: "NOT_FOUND" }, 404);
  const owner = new URL(request.url).searchParams.get("owner");
  if (!owner || !isAddress(owner)) return mockResponse({ code: "INVALID_WALLET" }, 400);
  try {
    return mockResponse({
      authorized: await isDevnetSignerAuthorized(request.headers.get("authorization"), owner),
    });
  } catch (error) {
    return error instanceof DevnetSignerError && error.code === "UNAUTHORIZED"
      ? mockResponse({ code: error.code }, 401)
      : mockResponse({ code: "SIGNER_UNAVAILABLE" }, 503);
  }
}
