import type { Metadata } from "next";
import { SecuritySettingsPage } from "@/features/settings/security-settings-page";

export const metadata: Metadata = { title: "Keamanan | 1Stocks" };

export default function SecurityRoute() {
  return <SecuritySettingsPage />;
}
