"use client";

import type { ReactNode } from "react";
import { useWalletSession } from "@/features/account/model/use-wallet-session";
import { SettingsNav } from "@/features/settings/components/settings-nav";

export function SettingsFrame({ children }: { children: ReactNode }) {
  const session = useWalletSession();
  if (session.status !== "signed-in") return children;

  return (
    <div className="grid w-full min-w-0 items-start gap-6 md:grid-cols-[220px_minmax(0,1fr)]">
      <SettingsNav />
      <div className="w-full min-w-0 *:w-full! *:max-w-none!">{children}</div>
    </div>
  );
}
