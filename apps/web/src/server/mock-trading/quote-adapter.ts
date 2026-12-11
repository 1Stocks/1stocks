import type {
  BuyToken,
  IssuerSelection,
  PurchaseRoute,
  StockQuoteResult,
  StockQuotesResponse,
} from "@1stocks/shared";
import type { MockAssessment } from "@/types/mock-trading.types";
import { mockBuyQuotes } from "./aggregator";
import { assessIssuers } from "./assessment";
import { TOKEN_SCALE, type Ledger } from "./ledger";

export function mockStockQuotes(
  amountAtomic: string,
  ledger: Ledger,
  secret: string,
  now?: number,
): StockQuotesResponse & { mock: true; scoring: MockAssessment } {
  const { offers, scoring, fetchedAt, expiresAt } = mockBuyQuotes(
    amountAtomic,
    ledger,
    secret,
    now,
  );
  const input = {
    symbol: "IDRX",
    mint: "DEMO-IDRX-1STOCKS",
    decimals: 2,
    amountAtomic,
  } as const;
  // The current review reads issuer documents and risk copy for these two tokens only.
  const supported = offers.filter(
    (offer): offer is typeof offer & { token: BuyToken } => offer.token !== "AAPLB",
  );
  const selection: IssuerSelection = {
    candidates: [],
    decision: { status: "unavailable", reason: "NO_FRESH_ROUTES" },
  };
  const best = assessIssuers(supported).winner;
  const quotes: StockQuoteResult[] = supported.map((offer) => {
    const output = {
      symbol: offer.token,
      mint: `DEMO-${offer.token}-1STOCKS`,
      decimals: 8,
      amountAtomic: String(offer.tokenAtomic),
    };
    const route: PurchaseRoute = {
      id: `mock-${offer.token}`,
      issuer: offer.token === "AAPLon" ? "ondo" : "xstocks",
      funding: { chainId: "mock", address: input.mint },
      deployment: { chainId: "mock", address: output.mint },
      provider: "Mock",
      tool: null,
    };
    const cost = offer.costPerShare.toFixed(2);
    selection.candidates.push({
      token: offer.token,
      status: "quotable",
      quoteId: offer.quoteId,
      productEligibility: "verified",
      receiveBufferBps: 0,
      gaps: offer.slippage >= 0.01 ? ["PRICE_IMPACT_EXCEEDED"] : [],
      costPerShare: { estimated: cost, atMinimumReceived: cost },
    });
    if (offer.token === best) {
      selection.decision = {
        status: "recommended",
        token: offer.token,
        quoteId: offer.quoteId,
        route,
        reason: "LOWEST_VERIFIED_EXECUTION_COST",
      };
    }
    return {
      status: "quoted",
      quoteId: offer.quoteId,
      token: offer.token,
      fetchedAt: new Date(fetchedAt).toISOString(),
      expiresAt: new Date(expiresAt).toISOString(),
      router: "Mock",
      route,
      output,
      minimumOutputAtomic: output.amountAtomic,
      idrxPerToken: ((Number(amountAtomic) / 100 / offer.tokenAtomic) * TOKEN_SCALE).toFixed(2),
      feeCosts: [
        {
          name: "Mock",
          amount: { ...input, amountAtomic: String(offer.feeAtomic) },
          included: true,
        },
      ],
      gasCosts: [],
      costData: "reported",
    };
  });
  selection.candidates.push({ token: "AAPLB", status: "excluded", reason: "UNSUPPORTED_SOLANA" });
  return {
    source: "LI.FI",
    cluster: "solana-mainnet",
    mode: "quote-only",
    mock: true,
    side: "buy",
    input,
    quotes,
    selection,
    scoring,
  };
}
