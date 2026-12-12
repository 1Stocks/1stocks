export type TradeSide = "buy" | "sell";

export type TradingIssuer = {
  token: string;
  name: string;
  documentUrl: string | null;
};

export type LiveFeedItem = {
  id: string;
  nameMask: string;
  side: TradeSide;
  amountIdr: number | null;
  shares: string | null;
  minutesAgo: number;
};

export type TradeHistoryStatus = "filled" | "pending" | "failed";

export type TradeHistoryItem = {
  id: string;
  at: string;
  ticker: string;
  token?: string;
  side: TradeSide;
  priceIdr: number;
  shares: string;
  totalIdr: number;
  status: TradeHistoryStatus;
  feeIdr?: number;
  txUrl?: string;
};

export type HoldingItem = {
  id: string;
  ticker: string;
  token: string;
  shares: string;
  averagePriceIdr: number | null;
  valueIdr: number;
};

export type Fundamentals = {
  marketCapUsd: number;
  openUsd: number;
  previousCloseUsd: number;
  dayLowUsd: number;
  dayHighUsd: number;
  week52LowUsd: number;
  week52HighUsd: number;
  averageVolume: string;
  pe: string;
  epsUsd: number;
  dividend: string;
  beta: string;
  sharesOutstanding: string;
  sectorKey: "technology" | "finance" | "consumer" | "communication";
  industryKey: "consumerElectronics" | "software" | "internet" | "automotive" | "payments";
  exchangeCode: string;
  exchangeName: string;
  nextEarnings: string;
  ceo: string;
  headquarters: string;
  employees: string;
};

export type IssuerLogicRow = {
  token: string;
  issuer: string;
  legalEntity: string;
  chain: string;
  collateral: string;
  dividend: string;
  fees: string;
  transfer: string;
  sharesPerToken: string;
};

export type StockPeer = {
  ticker: string;
  name: string;
  issuerCount: number;
  priceIdr: number | null;
  changePct: number | null;
};

export type TradingProfile = {
  mockDevnet?: true;
  ticker: string;
  name: string;
  shortName: string;
  displayName: string;
  exchange: string | null;
  logoUrl: string | null;
  tradingViewSymbol: string | null;
  tradable: boolean;
  referencePriceIdr: number | null;
  referencePriceUsd: number | null;
  changePct: number | null;
  previousCloseUsd: number | null;
  rupiahPerUsd: number | null;
  minOrderIdr: number;
  balanceIdr: number;
  holdingsShares: string;
  maxSellShares?: string;
  marketOpen: boolean;
  accountRestricted: boolean;
  issuers: TradingIssuer[];
  feed: LiveFeedItem[];
  /** Server says the mock Just bought stream is enabled for this response. */
  liveActivity?: boolean;
  history: TradeHistoryItem[];
  holdings: HoldingItem[];
  fundamentals: Fundamentals | null;
  issuerLogic: IssuerLogicRow[] | null;
  peers: StockPeer[];
};
