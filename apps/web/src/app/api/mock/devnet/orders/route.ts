import { z } from "zod";
import { mockDevnetEnabled } from "@/server/mock-trading/devnet-config";
import { mockDevnetOrder } from "@/server/mock-trading/devnet-orders";
import { mockResponse } from "@/server/mock-trading/session";

import {
  delegatedDevnetEnabled,
  DevnetSignerError,
  signDevnetForUser,
} from "@/server/privy-devnet-signer";

export const runtime = "nodejs";

const bodySchema = z.object({
  quoteId: z.string().max(2_000),
  transaction: z
    .string()
    .min(1)
    .max(1_700)
    .regex(/^[A-Za-z0-9+/]+={0,2}$/)
    .optional(),
});

export async function POST(request: Request) {
  if (!mockDevnetEnabled()) return mockResponse({ code: "NOT_FOUND" }, 404);
  if (request.headers.get("sec-fetch-site") === "cross-site")
    return mockResponse({ code: "FORBIDDEN" }, 403);
  const input = bodySchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return mockResponse({ code: "INVALID_ORDER" }, 400);
  try {
    if (delegatedDevnetEnabled()) {
      if (request.headers.get("sec-fetch-site") !== "same-origin" || input.data.transaction)
        return mockResponse({ code: "FORBIDDEN" }, 403);
      const authorization = request.headers.get("authorization");
      if (!authorization) return mockResponse({ code: "UNAUTHORIZED" }, 401);
      return await mockDevnetOrder(input.data.quoteId, (order) =>
        signDevnetForUser({ ...order, authorization }),
      );
    }
    return await mockDevnetOrder(input.data.quoteId, input.data.transaction);
  } catch (error) {
    if (error instanceof DevnetSignerError)
      return mockResponse(
        { code: error.code },
        error.code === "UNAUTHORIZED" ? 401 : error.code === "SIGNER_REQUIRED" ? 403 : 503,
      );
    return mockResponse({ code: "RPC_UNAVAILABLE" }, 503);
  }
}
