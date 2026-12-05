import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { MarketsPage } from "@/features/markets";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("markets") };
}

export default async function MarketsRoute({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[]; halaman?: string }>;
}) {
  const { q, halaman } = await searchParams;
  const initialQuery = typeof q === "string" ? q.trim().slice(0, 80) : "";
  const initialPage = Math.max(1, Number.parseInt(halaman ?? "1", 10) || 1);
  return (
    <MarketsPage
      key={`${initialPage}:${initialQuery}`}
      initialQuery={initialQuery}
      initialPage={initialPage}
    />
  );
}
