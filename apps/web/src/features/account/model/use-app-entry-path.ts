"use client";

import { useSyncExternalStore } from "react";
import { appEntryPath } from "./onboarding-entry";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

const serverPath = () => "/home" as const;

export function useAppEntryPath(userId?: string) {
  return useSyncExternalStore(subscribe, () => appEntryPath(userId), serverPath);
}
