import type { BuyToken, IssuerToken, TokenSymbol } from "./tokens";

export type QuoteAmount<Symbol extends string = TokenSymbol> = {
  symbol: Symbol;
  mint: string;
  decimals: number;
  amountAtomic: string;
};

export type QuoteFee = {
  name: string;
  amount: QuoteAmount<string>;
  included?: boolean;
  reportedUsd?: string;
};

export type TradeSide = "buy" | "sell";

export type QuoteErrorCode = "NO_ROUTE" | "TIMEOUT" | "RATE_LIMITED" | "UPSTREAM_ERROR" | "BUSY";

type RouteAsset = { chainId: string; address: string };

export type PurchaseRoute = {
  id: string;
  issuer: "xstocks" | "ondo" | "bstocks";
  funding: RouteAsset;
  deployment: RouteAsset;
  provider: string;
  tool: string | null;
};

export type StockQuoteResult =
  | {
      status: "quoted";
      token: BuyToken;
      quoteId: string;
      fetchedAt: string;
      expiresAt: string;
      router: string | null;
      route?: PurchaseRoute;
      output: QuoteAmount<BuyToken | "IDRX">;
      /** Token amount sold. Present on sell quotes. */
      spent?: QuoteAmount<BuyToken>;
      minimumOutputAtomic: string;
      idrxPerToken: string;
      feeCosts: QuoteFee[];
      gasCosts: QuoteFee[];
      costData?: "reported" | "partial";
    }
  | { status: "unavailable"; token: BuyToken; code: QuoteErrorCode };

export type IssuerComparisonGap =
  | "ELIGIBILITY_UNVERIFIED"
  | "EXPOSURE_UNVERIFIED"
  | "COST_INCOMPLETE"
  | "BUDGET_EXCEEDED"
  | "PRICE_IMPACT_EXCEEDED";

export type IssuerProfile = {
  documentUrl: string;
};

export type IssuerEvaluation =
  | {
      token: IssuerToken;
      status: "excluded";
      reason:
        | "UNSUPPORTED_SOLANA"
        | "JURISDICTION_RESTRICTED"
        | "PRODUCT_RESTRICTED"
        | "QUOTE_EXPIRED"
        | QuoteErrorCode;
    }
  | {
      token: BuyToken;
      status: "quotable";
      quoteId: string;
      productEligibility: "verified" | "unverified";
      receiveBufferBps: number;
      gaps: IssuerComparisonGap[];
      costPerShare?: { estimated: string; atMinimumReceived: string };
    };

export type IssuerSelection = {
  candidates: IssuerEvaluation[];
  decision:
    | {
        status: "recommended";
        token: BuyToken;
        quoteId: string;
        route: PurchaseRoute;
        reason: "LOWEST_VERIFIED_EXECUTION_COST" | "HIGHEST_PROCEEDS";
      }
    | { status: "only_quotable"; token: BuyToken; quoteId: string; reason: "ONLY_FRESH_ROUTE" }
    | {
        status: "unavailable";
        reason:
          | "NO_FRESH_ROUTES"
          | "MISSING_COMPARISON_DATA"
          | "INCOMPARABLE_PRODUCTS"
          | "COST_TIE"
          | "COST_RANGES_OVERLAP";
      };
};

export type QuoteNetwork = "Solana" | "Ethereum" | "BNB Smart Chain";

export type FundingBasis =
  "solana-usdc" | "ethereum-prefunded-usdc" | "bnb-prefunded-binance-peg-usdc";

export type FundingBenchmark = {
  idrBudgetAtomic: string;
  conversion: "LI.FI IDRX to USDC on Solana";
  minimumUsdcAtomic: string;
  expectedUsdcAtomic: string;
  minimumRateUsdcPerIdrx: string;
  fetchedAt: string;
  expiresAt: string;
};

export type ShareExposure = {
  estimateAtomic: string;
  minimumAtomic: string;
  decimals: number;
  source: string;
  observedAt: string;
  basis: "raw-times-issuer-multiplier" | "evm-equity-adjusted";
};

export type MultichainOffer = { token: BuyToken; network: QuoteNetwork } & (
  | { status: "unavailable"; code: QuoteErrorCode }
  | {
      status: "quoted";
      route: PurchaseRoute;
      funding: QuoteAmount<"USDC">;
      fundingBasis: FundingBasis;
      walletRequirements: {
        balance: "hypothetical";
        sourceWallet: QuoteNetwork;
        destinationWallet: QuoteNetwork;
        sourceGasAsset: "SOL" | "ETH" | "BNB";
        destinationGas: "same-chain" | "unverified";
      };
      shareExposure: ShareExposure | null;
      output: QuoteAmount<BuyToken>;
      minimumOutputAtomic: string;
      feeCosts: QuoteFee[];
      gasCosts: QuoteFee[];
      costData: "reported" | "partial";
      fetchedAt: string;
      expiresAt: string;
    }
);

export type MultichainPreview = {
  mode: "indicative";
  productionEligibility: "UNKNOWN";
  benchmark: FundingBenchmark | null;
  financialComparison: "ABSTAIN";
  offers: MultichainOffer[];
};

export type StockQuotesResponse = {
  source: "LI.FI";
  cluster: "solana-mainnet";
  mode: "quote-only";
  /** Omitted by older payloads. Treat a missing side as a buy. */
  side?: TradeSide;
  /** Canonical share amount on sell, such as `0.02812`. */
  tradedShares?: string;
  input: QuoteAmount<"IDRX">;
  quotes: StockQuoteResult[];
  selection: IssuerSelection;
  multichain?: MultichainPreview;
};
