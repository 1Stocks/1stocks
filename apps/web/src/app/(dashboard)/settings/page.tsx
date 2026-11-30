import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ProfileSettingsPage } from "@/features/settings/profile-settings-page";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("settings") };
}

export default function SettingsRoute() {
  return <ProfileSettingsPage />;
}
