"use client";

import { useMemo, useState, type ReactNode } from "react";
import {
  WalletSessionContext,
  type WalletSession,
} from "@/features/account/model/use-wallet-session";
import {
  e2eFixtureEvmWallet,
  e2eFixtureToken,
  e2eFixtureWallet,
  type E2eFixture,
} from "./fixture-cookie";

export function E2eFixtureSession({
  initial,
  children,
}: {
  initial: E2eFixture;
  children: ReactNode;
}) {
  const [status, setStatus] = useState(initial);
  const [failed, setFailed] = useState(false);

  const session = useMemo<WalletSession>(() => {
    switch (status) {
      case "signed-out":
        return {
          status: "signed-out",
          pending: false,
          failed,
          login: () => setFailed(true),
        };
      case "signed-in":
      case "external-solana":
      case "external-evm":
        return {
          status: "signed-in",
          userId: "did:privy:e2e-fixture",
          getAccessToken: async () => e2eFixtureToken,
          google:
            status === "signed-in"
              ? { name: "Fixture Account", email: "fixture@example.com" }
              : undefined,
          wallet:
            status === "signed-in"
              ? { status: "ready", address: e2eFixtureWallet, source: "embedded", chain: "solana" }
              : status === "external-evm"
                ? {
                    status: "ready",
                    address: e2eFixtureEvmWallet,
                    source: "external",
                    chain: "ethereum",
                  }
                : {
                    status: "ready",
                    address: e2eFixtureWallet,
                    source: "external",
                    chain: "solana",
                  },
          logout: () => {
            setFailed(false);
            setStatus("signed-out");
          },
          exportWallet: async () => {
            if (document.cookie.split(";").some((part) => part.trim() === "e2e-export=fail")) {
              throw new Error("export-cancelled");
            }
          },
          pending: false,
          failed,
        };
      default: {
        const unreachable: never = status;
        return unreachable;
      }
    }
  }, [failed, status]);

  const label = status === "signed-out" ? "Fixture signed out" : "Fixture session ready";

  return (
    <WalletSessionContext.Provider value={session}>
      <p className="sr-only" role="status">
        {label}
      </p>
      {children}
    </WalletSessionContext.Provider>
  );
}
