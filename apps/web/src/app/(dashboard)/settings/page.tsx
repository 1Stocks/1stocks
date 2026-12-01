import type { Metadata } from "next";
import { ProfileSettingsPage } from "@/features/settings/profile-settings-page";

export const metadata: Metadata = { title: "Pengaturan | 1Stocks" };

export default function SettingsRoute() {
  return <ProfileSettingsPage />;
}
