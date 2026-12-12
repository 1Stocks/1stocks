import { z } from "zod";
import type { MockBuyQuotes } from "@/types/quote.types";

const completedResponse = z.object({
  status: z.literal("completed"),
  output: z.array(
    z.object({
      type: z.string(),
      content: z.array(z.object({ type: z.string(), text: z.string().optional() })).optional(),
    }),
  ),
});
const summaryText = z.string().trim().min(1).max(600);

export async function explainMockIssuers(
  snapshot: MockBuyQuotes,
  key: string,
  model: string,
  request = fetch,
) {
  const now = Date.now();
  if (
    !snapshot.quotes.some((quote) => quote.status === "quoted" && Date.parse(quote.expiresAt) > now)
  ) {
    return { status: "NO_FRESH_QUOTES" } as const;
  }

  const { candidates, reason, allFail, winner } = snapshot.scoring;
  try {
    const response = await request("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(12_000),
      body: JSON.stringify({
        model,
        store: false,
        max_output_tokens: 250,
        instructions:
          "In Indonesian, explain this simulated Apple token comparison in 1–3 short sentences, at most 500 characters. Start by identifying it as a simulation. Describe only the decisive checks, cost comparison, or quality tie-break supported by the supplied data. Explain recommendedToken as the precomputed demo outcome. If it is null, say no candidate passed all the demo checks. Do not choose a different token or imply real-world liquidity, reserves, investor rights, availability, or eligibility. Give no investment advice.",
        input: JSON.stringify({
          recommendedToken: allFail ? null : winner,
          reason,
          candidates: candidates.map(({ token, costPerShare, slippage, checks, quality }) => ({
            token,
            costPerShare,
            slippage,
            checks,
            quality,
          })),
        }),
      }),
    });
    if (!response.ok) {
      return { status: response.status === 429 ? "RATE_LIMITED" : "MODEL_UNAVAILABLE" } as const;
    }
    const payload = completedResponse.safeParse(await response.json());
    if (!payload.success) return { status: "INVALID_MODEL_OUTPUT" } as const;
    const message = payload.data.output.find(({ type }) => type === "message");
    const output = message?.content?.find(({ type }) => type === "output_text");
    const summary = summaryText.safeParse(output?.text);
    if (!summary.success) return { status: "INVALID_MODEL_OUTPUT" } as const;
    return {
      status: "OK",
      model,
      points: [{ text: summary.data, evidence: [] }],
      freshness: [],
    } as const;
  } catch (error) {
    return {
      status: error instanceof SyntaxError ? "INVALID_MODEL_OUTPUT" : "MODEL_UNAVAILABLE",
    } as const;
  }
}
