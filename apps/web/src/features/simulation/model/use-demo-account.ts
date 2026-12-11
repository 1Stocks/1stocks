"use client";

import { useMemo, useSyncExternalStore } from "react";
import { scenarioAccounts } from "./scenario-accounts";
import type { Account } from "./simulation-types";

const storageKey = "1stocks:demo-trading:v1";
const initialAccount = { ...scenarioAccounts[0], idr: 10_000_000 };
let fallback: string | null = null;

function snapshot() {
  if (fallback !== null) return fallback;
  try {
    return window.localStorage.getItem(storageKey);
  } catch {
    return null;
  }
}

function subscribe(notify: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (!event.key || event.key === storageKey) notify();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(storageKey, notify);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(storageKey, notify);
  };
}

function decode(raw: string | null): Account {
  if (!raw) return initialAccount;
  try {
    const value = JSON.parse(raw) as Account;
    return value &&
      Number.isFinite(value.idr) &&
      value.hold &&
      value.costs &&
      value.earn?.pos &&
      Array.isArray(value.txs)
      ? value
      : initialAccount;
  } catch {
    return initialAccount;
  }
}

export function useDemoAccount() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => null);
  const account = useMemo(() => decode(raw), [raw]);

  function save(changes: Partial<Account>) {
    if (snapshot() !== raw) return false;
    const updated = JSON.stringify({ ...account, ...changes });
    try {
      window.localStorage.setItem(storageKey, updated);
    } catch {
      fallback = updated;
    }
    window.dispatchEvent(new Event(storageKey));
    return true;
  }

  return { account, save };
}
