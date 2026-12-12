import type { IssuerToken, PurchaseRoute } from "@1stocks/shared";
import type { MockAssessment } from "@/types/mock-trading.types";
import type { TradingQuote, TradingQuotes, TradingSelection } from "@/types/quote.types";
import { mockBuyQuotes, mockIssuerSellQuotes } from "./aggregator";
import { QUOTE_TTL_MS, TOKEN_SCALE, type Ledger } from "./ledger";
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
  const selection: TradingSelection = {
    candidates: [],
    decision: { status: "unavailable", reason: "NO_FRESH_ROUTES" },
  };
  const quotes: TradingQuote[] = offers.map((offer) => {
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
    if (offer.token === scoring.winner && !scoring.allFail) {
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
      estimatedSlippageBps: offer.slippage * 10_000,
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
  return {
    source: "mock",
    cluster: assets ? "solana-devnet" : "mock-ledger",
    mode: "quote-only",
    mock: true,
    side: "buy",
    input,
    quotes,
    selection,
    scoring,
  };
}

type Quoted = Extract<TradingQuote, { status: "quoted" }>;
type SaleOffer = ReturnType<typeof mockIssuerSellQuotes>[number];

export function adaptMockSale(
  offer: SaleOffer,
  fetchedAt: number,
  expiresAt: number,
  assets?: NonNullable<ReturnType<typeof mockDevnetAssets>>,
): Quoted & { route: PurchaseRoute } {
  const { token, quoteId, tokenAtomic, amountAtomic, feeAtomic, slippage } = offer;
  const asset = assets?.stocks[token];
  const decimals = asset?.decimals ?? 8;
  const spent = {
    symbol: token,
    mint: asset?.mint ?? `DEMO-${token}-1STOCKS`,
    decimals,
    amountAtomic: stockOutputAtomic(tokenAtomic, decimals),
  };
  const output = {
    symbol: "IDRX",
    mint: assets?.idrx ?? "DEMO-IDRX-1STOCKS",
    decimals: 2,
    amountAtomic: String(amountAtomic),
  } as const;
  const issuers: Record<IssuerToken, PurchaseRoute["issuer"]> = {
    AAPLB: "bstocks",
    AAPLon: "ondo",
    AAPLx: "xstocks",
  };
  return {
    status: "quoted",
    token,
    quoteId,
    fetchedAt: new Date(fetchedAt).toISOString(),
    expiresAt: new Date(expiresAt).toISOString(),
    router: "Mock",
    route: {
      id: `mock-sell-${token}`,
      issuer: issuers[token],
      funding: { chainId: "mock", address: spent.mint },
      deployment: { chainId: "mock", address: output.mint },
      provider: "Mock",
      tool: null,
    },
    spent,
    output,
    minimumOutputAtomic: output.amountAtomic,
    idrxPerToken: (amountAtomic / 100 / (tokenAtomic / TOKEN_SCALE)).toFixed(2),
    estimatedSlippageBps: slippage * 10_000,
    feeCosts: [
      { name: "Mock", amount: { ...output, amountAtomic: String(feeAtomic) }, included: true },
    ],
    gasCosts: [],
    costData: "reported",
  };
}

export function selectMockSales(
  shares: string,
  quotes: ReturnType<typeof adaptMockSale>[],
  cluster: "solana-devnet" | "mock-ledger",
): TradingQuotes | undefined {
  const best = [...quotes].sort(
    (a, b) => Number(b.output.amountAtomic) - Number(a.output.amountAtomic),
  )[0];
  if (!best) return;
  return {
    source: "mock",
    cluster,
    mode: "quote-only",
    side: "sell",
    tradedShares: shares,
    input: { ...best.output, symbol: "IDRX", amountAtomic: "0" },
    quotes,
    selection: {
      candidates: quotes.map(({ token, quoteId }) => ({
        token,
        quoteId,
        status: "quotable",
        productEligibility: "verified",
        receiveBufferBps: 0,
        gaps: [],
      })),
      decision:
        quotes.length === 1
          ? {
              status: "only_quotable",
              token: best.token,
              quoteId: best.quoteId,
              reason: "ONLY_FRESH_ROUTE",
            }
          : {
              status: "recommended",
              token: best.token,
              quoteId: best.quoteId,
              route: best.route,
              reason: "HIGHEST_PROCEEDS",
            },
    },
  };
}

export function mockStockSellQuotes(
  shares: string,
  ledger: Ledger,
  secret: string,
  now = Date.now(),
) {
  const quotes = mockIssuerSellQuotes(shares, ledger, secret, now).map((offer) =>
    adaptMockSale(offer, now, now + QUOTE_TTL_MS),
  );
  return selectMockSales(shares, quotes, "mock-ledger");
}
