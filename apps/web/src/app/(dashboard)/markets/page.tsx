import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { MarketsPage } from "@/features/markets/markets-page";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("markets") };
}

export default function MarketsRoute({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[]; halaman?: string }>;
}) {
  return <MarketsPage searchParams={searchParams} />;
}
