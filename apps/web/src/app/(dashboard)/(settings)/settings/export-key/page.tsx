import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ExportKeyPage } from "@/features/settings";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("exportKey") };
}

export default function ExportKeyRoute() {
  return <ExportKeyPage />;
}
