import { z } from "zod";
import { apiEndpoints } from "@/lib/api-endpoints";
import { fetchJson } from "@/lib/http-client";

const analysisSchema = z.object({
  status: z.literal("OK"),
  model: z.string(),
  points: z.array(z.object({ text: z.string(), evidence: z.array(z.string()) })),
  freshness: z.array(z.object({ id: z.string(), fetchedAt: z.string(), expiresAt: z.string() })),
});

export async function requestIssuerAnalysis({
  symbol,
  amount,
  token,
}: {
  symbol: string;
  amount: string;
  token: string;
}) {
  const params = new URLSearchParams({ amountIdrx: amount });
  const body = await fetchJson<unknown>(`${apiEndpoints.analysis(symbol)}?${params}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    timeoutMs: 32_000,
  });
  return analysisSchema.parse(body);
}
