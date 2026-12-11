"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { MockDeposit, MockDepositSettlement } from "@/types/mock-deposit.types";

type SavedDeposit = { draft: MockDeposit; settlement?: MockDepositSettlement };

const key = "1stocks:mock-deposit:v1";
let fallback: string | null = null;

function read() {
  try {
    return sessionStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(key, onChange);
  return () => window.removeEventListener(key, onChange);
}

export function saveDeposit(value: SavedDeposit) {
  fallback = JSON.stringify(value);
  try {
    sessionStorage.setItem(key, fallback);
  } catch {
    // Same-tab navigation can continue from memory.
  }
  window.dispatchEvent(new Event(key));
}

export function settleDeposit(draft: MockDeposit, settlement: MockDepositSettlement) {
  const saved = parseDeposit(read());
  if (saved?.draft.id === draft.id) saveDeposit({ draft, settlement });
}

function parseDeposit(raw: string | null) {
  if (!raw) return null;
  try {
    const saved = JSON.parse(raw) as SavedDeposit;
    return saved.draft?.ticket && Number.isSafeInteger(saved.draft.amountIdr) ? saved : null;
  } catch {
    return null;
  }
}

export function useDepositDraft() {
  const raw = useSyncExternalStore(subscribe, read, () => null);
  return useMemo(() => parseDeposit(raw), [raw]);
}
