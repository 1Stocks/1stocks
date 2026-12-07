import type { HomeDashboardData } from "@/types/home.types";

export type HomeView = "empty" | "balance" | "portfolio";

export function homeView(data: HomeDashboardData): HomeView {
  if (data.isEmptyAccount || (data.rupiahBalanceIdr === 0 && data.sharesHeld === 0)) {
    return "empty";
  }
  if (data.sharesHeld === 0) return "balance";
  return "portfolio";
}
