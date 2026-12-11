import type { ReactNode } from "react";
import { dashboardDataSource } from "@/server/dashboard-data-source";
import { AppShell } from "@/components/layout/app-shell";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const source = dashboardDataSource();
  return (
    <AppShell mockDevnet={source === "mock-devnet"} ledger={source === "ledger"}>
      {children}
    </AppShell>
  );
}
