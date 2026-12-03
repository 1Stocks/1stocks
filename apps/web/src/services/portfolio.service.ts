import { z } from "zod";
import { fetchJson } from "@/lib/http-client";
import endpoint from "./endpoint.constant";

const holdingsSchema = z.object({
  cluster: z.literal("mainnet-beta"),
  holdings: z.array(
    z.object({
      token: z.enum(["AAPLx", "AAPLon"]),
      account: z.string(),
      amountAtomic: z.string(),
      amountDisplay: z.string().nullable(),
    }),
  ),
});

export async function getOfficialHoldings(symbol: string, address: string, signal?: AbortSignal) {
  const params = new URLSearchParams({ symbol, address });
  const body = await fetchJson<unknown>(`${endpoint.WALLET}/official-holdings?${params}`, {
    signal,
    timeoutMs: 8_000,
  });
  return holdingsSchema.parse(body);
}
