import { useQuery } from "@tanstack/react-query";
import { useWalletSession } from "@/features/account/model/use-wallet-session";
import { HttpError } from "@/lib/http-client";
import { requestIssuerAnalysis } from "@/services/analysis.service";
import type { QuoteSet } from "./buy-types";

type Analysis = Awaited<ReturnType<typeof requestIssuerAnalysis>>;
export type IssuerAnalysisState =
  "idle" | "loading" | "error" | "session-expired" | "rate-limited" | Analysis;

export function useIssuerAnalysis(symbol: string, set: QuoteSet) {
  const session = useWalletSession();
  const user = session.status === "signed-in" ? session : null;
  const query = useQuery({
    queryKey: ["issuer-analysis", user?.userId, symbol, set.amount, set.data.analysisProof],
    enabled: Boolean(user),
    staleTime: 60_000,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    queryFn: async ({ signal }) => {
      const token = await user?.getAccessToken();
      if (!token) throw new HttpError(401, "UNAUTHORIZED", null);
      return requestIssuerAnalysis({ symbol, amount: set.amount, quotes: set.data, token, signal });
    },
  });
  let state: IssuerAnalysisState = "idle";
  if (query.isFetching) state = "loading";
  else if (query.error instanceof HttpError && query.error.status === 401)
    state = "session-expired";
  else if (query.error instanceof HttpError && query.error.status === 429) state = "rate-limited";
  else if (query.isError) state = "error";
  else if (query.data) state = query.data;
  return { state, refresh: query.refetch, signedIn: Boolean(user) };
}
