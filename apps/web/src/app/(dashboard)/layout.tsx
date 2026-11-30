import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const sidebar = (await cookies()).get("sidebar_state")?.value;
  return <AppShell defaultOpen={sidebar !== "false"}>{children}</AppShell>;
}
