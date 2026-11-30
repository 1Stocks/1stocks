import { z } from "zod";
import { apiEndpoints } from "@/lib/api-endpoints";
import { fetchJson } from "@/lib/http-client";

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
  const body = await fetchJson<unknown>(`${apiEndpoints.officialHoldings}?${params}`, {
    signal,
    timeoutMs: 8_000,
  });
  return holdingsSchema.parse(body);
}
