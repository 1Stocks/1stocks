"use client";

import type { ReactNode } from "react";
import { PrivySessionProvider as LiveSessionProvider } from "@/features/account/privy-session-provider";
import E2eSessionGate from "./session-gate";

export function PrivySessionProvider({ children }: { children: ReactNode }) {
  return (
    <E2eSessionGate fallback={<LiveSessionProvider>{children}</LiveSessionProvider>}>
      {children}
    </E2eSessionGate>
  );
}
