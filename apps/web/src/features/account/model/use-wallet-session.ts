"use client";

import { createContext, useContext } from "react";

export type Wallet =
  | { status: "loading" }
  | { status: "unavailable"; retry: () => void }
  | { status: "ready"; address: string; source: "embedded"; chain: "solana" }
  | { status: "ready"; address: string; source: "external"; chain: "solana" | "ethereum" };

export type WalletSession =
  | { status: "unconfigured" | "misconfigured" | "loading" | "unavailable" }
  | { status: "signed-out"; login: () => void; pending: boolean; failed: boolean }
  | {
      status: "signed-in";
      userId: string;
      getAccessToken: () => Promise<string | null>;
      email?: string;
      google?: { name: string | null; email: string };
      wallet: Wallet;
      embeddedWalletAddress?: string;
      managedDevnet?: boolean;
      authorizeDevnet?: () => Promise<void>;
      logout: () => void;
      exportWallet: () => Promise<void>;
      pending: boolean;
      failed: boolean;
    };

export const WalletSessionContext = createContext<WalletSession>({ status: "unconfigured" });

export function useWalletSession() {
  return useContext(WalletSessionContext);
}

export function walletSolanaAddress(session: WalletSession) {
  if (
    session.status === "signed-in" &&
    session.wallet.status === "ready" &&
    session.wallet.chain === "solana"
  ) {
    return session.wallet.address;
  }
}
