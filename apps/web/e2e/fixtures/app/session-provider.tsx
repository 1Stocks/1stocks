"use client";

import type { ReactNode } from "react";
import { PrivySessionProvider as LiveSessionProvider } from "@/features/account/privy-session-provider";
import E2eSessionGate from "./session-gate";

export function PrivySessionProvider({
  children,
  ...options
}: {
  children: ReactNode;
  preferEmbedded?: boolean;
  devnetConsent?: { signerId: string; policyId: string };
}) {
  return (
    <E2eSessionGate fallback={<LiveSessionProvider {...options}>{children}</LiveSessionProvider>}>
      {children}
    </E2eSessionGate>
  );
}
