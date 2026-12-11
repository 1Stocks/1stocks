import type {
  BuyToken,
  IssuerEvaluation,
  IssuerSelection,
  IssuerToken,
  QuoteAmount,
  StockQuoteResult,
  StockQuotesResponse,
} from "@1stocks/shared";

type WithIssuer<T> = T extends { token: BuyToken } ? Omit<T, "token"> & { token: IssuerToken } : T;

export type TradingIssuerEvaluation = WithIssuer<IssuerEvaluation>;
export type TradingSelection = {
  candidates: TradingIssuerEvaluation[];
  decision: WithIssuer<IssuerSelection["decision"]>;
};

type Quoted = Extract<StockQuoteResult, { status: "quoted" }>;
export type TradingQuote =
  | (Omit<Quoted, "token" | "output"> & {
      token: IssuerToken;
      output: QuoteAmount<IssuerToken | "IDRX">;
    })
  | WithIssuer<Extract<StockQuoteResult, { status: "unavailable" }>>;

export type TradingQuotes = Omit<
  StockQuotesResponse,
  "cluster" | "source" | "quotes" | "selection"
> & {
  cluster: "solana-mainnet" | "solana-devnet";
  source: "LI.FI" | "mock";
  quotes: TradingQuote[];
  selection: TradingSelection;
};

export type QuoteProblem =
  | "ORDER_PENDING"
  | "DEVNET_ORDER_FAILED"
  | "QUOTE_NOT_CONFIGURED"
  | "INVALID_AMOUNT"
  | "RATE_LIMITED"
  | "UPSTREAM_ERROR"
  | "TIMEOUT"
  | "LOAD_FAILED";
