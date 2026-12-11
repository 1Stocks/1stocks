import type { PurchaseRoute } from "@1stocks/shared";
import type { MockAssessment } from "@/types/mock-trading.types";
import type { TradingQuote, TradingQuotes, TradingSelection } from "@/types/quote.types";
import { mockBuyQuotes } from "./aggregator";
import { assessIssuers } from "./assessment";
import { TOKEN_SCALE, type Ledger } from "./ledger";
import type { mockDevnetAssets } from "./devnet-config";

export function stockOutputAtomic(units: number, decimals: number) {
  return (BigInt(units) * 10n ** BigInt(decimals - 8)).toString();
}

export function mockStockQuotes(
  amountAtomic: string,
  ledger: Ledger,
  secret: string,
  now?: number,
): TradingQuotes & { mock: true; scoring: MockAssessment } {
  return adaptMockQuotes(amountAtomic, mockBuyQuotes(amountAtomic, ledger, secret, now));
}

export function adaptMockQuotes(
  amountAtomic: string,
  { offers, scoring, fetchedAt, expiresAt }: ReturnType<typeof mockBuyQuotes>,
  assets?: NonNullable<ReturnType<typeof mockDevnetAssets>>,
): TradingQuotes & { mock: true; scoring: MockAssessment } {
  const input = {
    symbol: "IDRX",
    mint: assets?.idrx ?? "DEMO-IDRX-1STOCKS",
    decimals: 2,
    amountAtomic,
  } as const;
  const supported = assets ? offers : offers.filter(({ token }) => token !== "AAPLB");
  const selection: TradingSelection = {
    candidates: [],
    decision: { status: "unavailable", reason: "NO_FRESH_ROUTES" },
  };
  const best = assets ? scoring.winner : assessIssuers(supported).winner;
  const quotes: TradingQuote[] = supported.map((offer) => {
    const asset = assets?.stocks[offer.token];
    const decimals = asset?.decimals ?? 8;
    const output = {
      symbol: offer.token,
      mint: asset?.mint ?? `DEMO-${offer.token}-1STOCKS`,
      decimals,
      amountAtomic: stockOutputAtomic(offer.tokenAtomic, decimals),
    };
    const route: PurchaseRoute = {
      id: `mock-${offer.token}`,
      issuer: offer.token === "AAPLB" ? "bstocks" : offer.token === "AAPLon" ? "ondo" : "xstocks",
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
  if (!assets) {
    selection.candidates.push({ token: "AAPLB", status: "excluded", reason: "UNSUPPORTED_SOLANA" });
  }
  return {
    source: assets ? "mock" : "LI.FI",
    cluster: assets ? "solana-devnet" : "solana-mainnet",
    mode: "quote-only",
    mock: true,
    side: "buy",
    input,
    quotes,
    selection,
    scoring,
  };
}
