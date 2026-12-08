import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { NotificationSettingsPage } from "@/features/settings";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("notifications") };
}

export default function NotificationsRoute() {
  return <NotificationSettingsPage />;
}
