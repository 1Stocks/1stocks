import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { SecuritySettingsPage } from "@/features/settings/security-settings-page";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("security") };
}

export default function SecurityRoute() {
  return <SecuritySettingsPage />;
}
