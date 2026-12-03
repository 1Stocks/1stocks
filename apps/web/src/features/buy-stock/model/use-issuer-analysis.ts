import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { HttpError } from "@/lib/http-client";
import { requestIssuerAnalysis } from "@/services/analysis.service";

type Analysis = Awaited<ReturnType<typeof requestIssuerAnalysis>>;
export type IssuerAnalysisState =
  "idle" | "loading" | "error" | "session-expired" | "rate-limited" | Analysis;

function isRateLimited(error: unknown) {
  if (!(error instanceof HttpError)) return false;
  const status = (error.body as { status?: string } | null)?.status;
  return error.status === 429 || status === "RATE_LIMITED";
}

export function useIssuerAnalysis(symbol: string) {
  const [state, setState] = useState<IssuerAnalysisState>("idle");
  const mutation = useMutation({
    mutationFn: (input: { amount: string; token: string }) =>
      requestIssuerAnalysis({ symbol, amount: input.amount, token: input.token }),
  });

  async function request(amount: string, token: string | null) {
    if (!token) {
      setState("session-expired");
      return;
    }
    setState("loading");
    try {
      setState(await mutation.mutateAsync({ amount, token }));
    } catch (error) {
      if (error instanceof HttpError && error.status === 401) setState("session-expired");
      else if (isRateLimited(error)) setState("rate-limited");
      else setState("error");
    }
  }

  return { state, request };
}
