import type { IssuerToken } from "@1stocks/shared";

export type MockOrderReceipt = {
  id: string;
  state: "pending" | "filled";
  settlesInMs: number;
  shares: number;
};

export type MockPortfolio = {
  balanceIdr: number;
  holdingsShares: string;
  holdings: {
    id: IssuerToken;
    ticker: string;
    token: IssuerToken;
    shares: string;
    averagePriceIdr: number;
    costBasisIdr: number;
    valueIdr: number;
  }[];
  history: ({
    id: string;
    createdAt: number;
    expiresAt: number;
    amountAtomic: number;
    status: "pending" | "filled";
  } & (
    | { type: "buy"; token: IssuerToken; tokenAtomic: number; shares: number; feeAtomic: number }
    | {
        type: "sell";
        lots: Partial<Record<IssuerToken, number>>;
        shares: number;
        feeAtomic: number;
      }
    | { type: "deposit" | "withdraw" }
  ))[];
};

export type MockAssessment = {
  candidates: {
    token: IssuerToken;
    costPerShare: number;
    slippage: number;
    checks: { reserves: boolean; liquidity: boolean; tradability: boolean; dividends: boolean };
    quality: number;
  }[];
  winner: IssuerToken | null;
  allFail: boolean;
  reason: "allFail" | "lowestCost" | "qualityTieBreak";
};
