import { z } from "zod";
import { apiEndpoints } from "@/lib/api-endpoints";
import { fetchJson } from "@/lib/http-client";

const balanceSchema = z.object({ lamports: z.string().regex(/^\d+$/) });

export async function getSolanaBalance(address: string, signal?: AbortSignal) {
  const params = new URLSearchParams({ address });
  const body = await fetchJson<unknown>(`${apiEndpoints.solanaBalance}?${params}`, {
    signal,
    timeoutMs: 8_000,
  });
  return balanceSchema.parse(body);
}
