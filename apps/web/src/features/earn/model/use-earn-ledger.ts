"use client";

import { useMemo, useSyncExternalStore } from "react";
import { useWalletSession, walletSolanaAddress } from "@/features/account/model/use-wallet-session";
import { applyEarnOrder, readEarnLedger } from "./earn-ledger";

const ledgerChanged = "1stocks:earn-ledger";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(ledgerChanged, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(ledgerChanged, onChange);
  };
}

export function useEarnLedger(mockDevnet: boolean, enabled = true) {
  const session = useWalletSession();
  const owner = mockDevnet ? walletSolanaAddress(session) : undefined;
  const scope = owner
    ? `wallet:${owner}`
    : `sample:${session.status === "signed-in" ? session.userId : "guest"}`;
  const pending =
    session.status === "loading" ||
    (mockDevnet && session.status === "signed-in" && session.wallet.status === "loading");
  const key = `1stocks:earn:v1:${scope}`;
  const raw = useSyncExternalStore(
    subscribe,
    () => {
      if (!enabled || pending) return "";
      try {
        return localStorage.getItem(key) ?? "";
      } catch {
        return "";
      }
    },
    () => "",
  );
  const ledger = useMemo(() => readEarnLedger(raw), [raw]);

  async function saveOrder(order: Parameters<typeof applyEarnOrder>[1], holding: number) {
    function commit() {
      const current = readEarnLedger(localStorage.getItem(key) ?? "");
      const next = applyEarnOrder(current, order, holding, Date.now());
      if (!next) return false;
      if (next === current) return true;
      localStorage.setItem(key, JSON.stringify(next));
      window.dispatchEvent(new Event(ledgerChanged));
      return true;
    }

    try {
      return navigator.locks ? await navigator.locks.request(key, commit) : commit();
    } catch {
      return false;
    }
  }

  return { ledger, saveOrder, owner, scope, pending };
}
