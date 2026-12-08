import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AdvancedSettingsPage } from "@/features/settings";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("advanced") };
}

export default function AdvancedRoute() {
  return <AdvancedSettingsPage />;
}
