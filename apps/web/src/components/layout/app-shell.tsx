"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { SkipLink } from "@/components/common/skip-link";
import { AppHeader } from "@/components/layout/app-header";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { PriceTicker } from "@/components/layout/price-ticker";
import { SidebarInset, SidebarProvider, useSidebar } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";

function CloseMobileSidebarOnNavigate() {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  useEffect(() => {
    setOpenMobile(false);
  }, [pathname, setOpenMobile]);
  return null;
}

export function AppShell({
  children,
  defaultOpen = true,
}: {
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  return (
    <TooltipProvider>
      <SidebarProvider defaultOpen={defaultOpen} className="dashboard min-h-svh">
        <SkipLink />
        <CloseMobileSidebarOnNavigate />
        <AppSidebar />
        <SidebarInset className="min-w-0">
          <AppHeader />
          <PriceTicker />
          <main
            id="app-content"
            tabIndex={-1}
            className="mx-auto w-full max-w-[1550px] px-4 pt-6 pb-12 outline-none sm:px-6"
          >
            {children}
          </main>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
