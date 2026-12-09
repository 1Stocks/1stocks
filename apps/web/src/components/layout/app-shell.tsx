"use client";

import type { ReactNode } from "react";
import { SkipLink } from "@/components/common/skip-link";
import { AppHeader } from "@/components/layout/app-header";
import { PriceTicker } from "@/components/layout/price-ticker";
import { TooltipProvider } from "@/components/ui/tooltip";

export function AppShell({ children }: { children: ReactNode; defaultOpen?: boolean }) {
  return (
    <TooltipProvider>
      <div className="min-h-svh bg-background">
        <SkipLink />
        <AppHeader />
        <PriceTicker />
        <main
          id="app-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-[1550px] min-w-0 overflow-x-clip px-4 pt-6 pb-12 outline-none sm:px-6"
        >
          {children}
        </main>
      </div>
    </TooltipProvider>
  );
}
