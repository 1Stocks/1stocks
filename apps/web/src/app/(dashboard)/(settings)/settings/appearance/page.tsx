import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AppearanceSettingsPage } from "@/features/settings";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("appearance") };
}

export default function AppearanceRoute() {
  return <AppearanceSettingsPage />;
}
