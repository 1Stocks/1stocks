"use client";

import { useQuery } from "@tanstack/react-query";
import { useWalletSession, walletSolanaAddress } from "@/features/account/model/use-wallet-session";
import { useMockPortfolio } from "@/features/portfolio/use-mock-portfolio";
import { buyReceipts, reconcileBuy } from "@/lib/solana/demo-buy-receipts";
import { depositReceipts, reconcileDeposit } from "@/lib/solana/demo-deposit-receipts";
import { requestMockDevnetHistory } from "@/services/mock-devnet.service";

export type HistorySource = "ledger" | "mock-devnet" | "legacy-devnet";

export type HistoryEntry = {
  id: string;
  type: "buy" | "sell" | "deposit" | "withdraw";
  token?: string;
  timestamp: number;
  amount: number;
  status: "pending" | "filled" | "failed";
  signature?: string;
};

function chainStatus(status: "pending" | "confirmed" | "failed"): HistoryEntry["status"] {
  return status === "confirmed" ? "filled" : status;
}

async function readDevnetHistory(
  owner: string,
  source: "mock-devnet" | "legacy-devnet",
  signal: AbortSignal,
) {
  const mock = source === "mock-devnet";
  const purchases = buyReceipts(owner).filter(
    ({ quoteId }) => quoteId.startsWith("devnet.") === mock,
  );
  const deposits = mock ? depositReceipts(owner) : [];
  const [buys, funding, chain] = await Promise.all([
    Promise.all(purchases.map((receipt) => reconcileBuy(owner, receipt).catch(() => receipt))),
    Promise.all(deposits.map((receipt) => reconcileDeposit(owner, receipt).catch(() => receipt))),
    mock ? requestMockDevnetHistory(owner, signal) : [],
  ]);

  const rows: HistoryEntry[] = [
    ...buys.map((receipt) => ({
      id: receipt.signature,
      signature: receipt.signature,
      type: receipt.side ?? "buy",
      token: receipt.token,
      amount: Number(receipt.amount) / (receipt.side === "sell" ? 100 : 1),
      timestamp: receipt.timestamp,
      status: chainStatus(receipt.status),
    })),
    ...funding.map((receipt) => ({
      id: receipt.signature,
      signature: receipt.signature,
      type: "deposit" as const,
      amount: receipt.amountIdr,
      timestamp: receipt.timestamp,
      status: chainStatus(receipt.status),
    })),
  ];
  const merged = new Map(rows.map((row) => [row.id, row]));
  for (const row of chain) merged.set(row.id, row);
  return [...merged.values()].sort((left, right) => right.timestamp - left.timestamp);
}

export function useTransactionHistory(
  source?: HistorySource,
  legacyBuyer?: string,
  enabled = true,
) {
  const session = useWalletSession();
  const wallet = walletSolanaAddress(session);
  const owner =
    source === "mock-devnet" || (source === "legacy-devnet" && wallet === legacyBuyer)
      ? wallet
      : undefined;
  const ledger = useMockPortfolio(enabled && source === "ledger");
  const devnet = useQuery({
    queryKey: ["devnet-buy-history", source, owner],
    enabled: enabled && source !== "ledger" && Boolean(owner),
    queryFn: ({ signal }) =>
      source && source !== "ledger" && owner ? readDevnetHistory(owner, source, signal) : [],
    refetchInterval: ({ state }) =>
      state.data?.some(({ status }) => status === "pending") ? 8_000 : false,
    refetchOnMount: "always",
  });

  if (source !== "ledger") {
    const isLoadingWallet =
      session.status === "loading" ||
      (session.status === "signed-in" && session.wallet.status === "loading");
    return {
      ...devnet,
      owner,
      isPending: isLoadingWallet || Boolean(owner && devnet.isPending),
      entries: owner ? devnet.data : undefined,
    };
  }

  const entries = ledger.data?.history.map<HistoryEntry>((entry) => ({
    id: entry.id,
    type: entry.type,
    token:
      entry.type === "buy"
        ? entry.token
        : entry.type === "sell"
          ? Object.keys(entry.lots).join(", ")
          : undefined,
    timestamp: entry.createdAt,
    amount: entry.amountAtomic / 100,
    status: entry.status,
  }));
  return { ...ledger, owner: undefined, entries };
}
