import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { DisclaimerPage } from "@/features/disclaimer";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("disclaimer") };
}

export default function DisclaimerRoute() {
  return <DisclaimerPage />;
}
