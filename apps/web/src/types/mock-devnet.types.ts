import type { IssuerToken } from "@1stocks/shared";

export type MockDevnetWallet = {
  balanceAtomic: string;
  holdings: {
    token: IssuerToken;
    amountAtomic: string;
    decimals: number;
    shares: number;
    valueIdrx: number;
  }[];
};

export type MockDevnetSigner = (transaction: Uint8Array) => Promise<Uint8Array>;

export type MockDevnetSubmission = { signature: string; lastValidBlockHeight: string };

export type MockDevnetHistoryEntry = {
  id: string;
  signature: string;
  type: "buy" | "sell" | "deposit";
  token?: IssuerToken;
  timestamp: number;
  amount: number;
  status: "filled";
};
