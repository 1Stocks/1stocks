"use client";

import { useSyncExternalStore } from "react";
import {
  defaultDisplayCurrency,
  isDisplayCurrency,
  type DisplayCurrency,
} from "@/features/settings/model/appearance";

const STORAGE_KEY = "display-currency:v1";

const listeners = new Set<() => void>();
let current: DisplayCurrency = defaultDisplayCurrency;
let listening = false;

function readStored(): DisplayCurrency {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && isDisplayCurrency(stored)) return stored;
  } catch {
    // Private browsing and disabled storage keep the default.
  }
  return defaultDisplayCurrency;
}

function publish(next: DisplayCurrency) {
  current = next;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return current;
}

function getServerSnapshot() {
  return defaultDisplayCurrency;
}

export function hydrateDisplayCurrency() {
  const stored = readStored();
  if (stored !== current) publish(stored);
  if (listening) return;
  listening = true;
  window.addEventListener("storage", onStorage);
}

function onStorage(event: StorageEvent) {
  if (event.key !== STORAGE_KEY || !event.newValue || !isDisplayCurrency(event.newValue)) return;
  if (event.newValue !== current) publish(event.newValue);
}

export function setDisplayCurrency(next: DisplayCurrency) {
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // The in-memory value still updates for this tab.
  }
  if (next !== current) publish(next);
}

export function useDisplayCurrency() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
