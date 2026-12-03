import { z } from "zod";
import { fetchJson } from "@/lib/http-client";
import endpoint from "./endpoint.constant";

const balanceSchema = z.object({ lamports: z.string().regex(/^\d+$/) });

export async function getSolanaBalance(address: string, signal?: AbortSignal) {
  const params = new URLSearchParams({ address });
  const body = await fetchJson<unknown>(`${endpoint.WALLET}/solana-balance?${params}`, {
    signal,
    timeoutMs: 8_000,
  });
  return balanceSchema.parse(body);
}
