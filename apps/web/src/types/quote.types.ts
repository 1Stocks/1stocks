import type {
  BuyToken,
  IssuerEvaluation,
  IssuerSelection,
  IssuerToken,
  QuoteAmount,
  StockQuoteResult,
  StockQuotesResponse,
} from "@1stocks/shared";
import type { MockAssessment } from "./mock-trading.types";

type WithIssuer<T> = T extends { token: BuyToken } ? Omit<T, "token"> & { token: IssuerToken } : T;

export type TradingIssuerEvaluation = WithIssuer<IssuerEvaluation>;
export type TradingSelection = {
  candidates: TradingIssuerEvaluation[];
  decision: WithIssuer<IssuerSelection["decision"]>;
};

type Quoted = Extract<StockQuoteResult, { status: "quoted" }>;
export type TradingQuote =
  | (Omit<Quoted, "token" | "output" | "spent"> & {
      token: IssuerToken;
      output: QuoteAmount<IssuerToken | "IDRX">;
      spent?: QuoteAmount<IssuerToken>;
      estimatedSlippageBps?: number;
    })
  | WithIssuer<Extract<StockQuoteResult, { status: "unavailable" }>>;

export type TradingQuotes = Omit<
  StockQuotesResponse,
  "cluster" | "source" | "quotes" | "selection"
> & {
  cluster: "solana-mainnet" | "solana-devnet" | "mock-ledger";
  source: "LI.FI" | "mock";
  quotes: TradingQuote[];
  selection: TradingSelection;
  analysisProof?: string;
};

export type MockBuyQuotes = TradingQuotes & {
  source: "mock";
  cluster: "solana-devnet" | "mock-ledger";
  side: "buy";
  mock: true;
  scoring: MockAssessment;
};

export type QuoteProblem =
  | "NO_ROUTE"
  | "SELL_POSITION_LIMIT"
  | "SELL_TOO_SMALL"
  | "SELL_RESERVE_LOW"
  | "RPC_UNAVAILABLE"
  | "ORDER_PENDING"
  | "ORDER_ALREADY_SETTLED"
  | "DEVNET_SIGNATURE_REQUIRED"
  | "DEVNET_ORDER_FAILED"
  | "QUOTE_NOT_CONFIGURED"
  | "SIDE_NOT_SUPPORTED"
  | "SELECTED_QUOTE_UNAVAILABLE"
  | "INSUFFICIENT_BALANCE"
  | "INVALID_AMOUNT"
  | "RATE_LIMITED"
  | "UPSTREAM_ERROR"
  | "TIMEOUT"
  | "LOAD_FAILED";
