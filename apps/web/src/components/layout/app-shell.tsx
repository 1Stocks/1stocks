"use client";

import type { ReactNode } from "react";
import { SkipLink } from "@/components/common/skip-link";
import { AppHeader } from "@/components/layout/app-header";
import { MobileAppNav } from "@/components/layout/mobile-app-nav";
import { PriceTicker } from "@/components/layout/price-ticker";
import { TooltipProvider } from "@/components/ui/tooltip";

export function AppShell({
  children,
  mockDevnet,
  ledger,
}: {
  children: ReactNode;
  mockDevnet: boolean;
  ledger: boolean;
}) {
  return (
    <TooltipProvider>
      <div className="min-h-svh bg-background">
        <SkipLink />
        <AppHeader mockDevnet={mockDevnet} ledger={ledger} />
        <PriceTicker />
        <main
          id="app-content"
          tabIndex={-1}
          className="min-w-0 overflow-x-clip pt-6 pb-24 outline-none md:pb-12"
        >
          {children}
        </main>
        <MobileAppNav />
      </div>
    </TooltipProvider>
  );
}
