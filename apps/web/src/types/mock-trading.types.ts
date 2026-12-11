import type { IssuerToken } from "@1stocks/shared";

export type MockOrderReceipt = {
  id: string;
  state: "pending" | "filled";
  settlesInMs: number;
  shares: number;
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
