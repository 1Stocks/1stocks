import { z } from "zod";
import { fetchJson } from "@/lib/http-client";
import endpoint from "./endpoint.constant";
import type { TradingQuotes } from "@/types/quote.types";

const analysisSchema = z.object({
  status: z.literal("OK"),
  model: z.string(),
  points: z.array(z.object({ text: z.string(), evidence: z.array(z.string()) })),
  issuerSources: z
    .array(
      z.object({
        id: z.string(),
        token: z.string(),
        source: z.url({ protocol: /^https$/ }),
        reviewedAt: z.iso.date(),
      }),
    )
    .default([]),
  freshness: z.array(z.object({ id: z.string(), fetchedAt: z.string(), expiresAt: z.string() })),
});

export async function requestIssuerAnalysis({
  symbol,
  amount,
  token,
  quotes,
  signal,
}: {
  symbol: string;
  amount: string;
  token: string;
  quotes: TradingQuotes;
  signal?: AbortSignal;
}) {
  const params = new URLSearchParams({ amountIdrx: amount });
  const body = await fetchJson<unknown>(`${endpoint.ANALYSIS}/${symbol}?${params}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(quotes),
    timeoutMs: 32_000,
    signal,
  });
  return analysisSchema.parse(body);
}
