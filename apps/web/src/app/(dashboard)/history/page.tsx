import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageContainer } from "@/components/layout/page-container";
import { HistoryPage } from "@/features/history";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("history") };
}

export default function HistoryRoute({
  searchParams,
}: {
  searchParams: Promise<{ jenis?: string | string[] }>;
}) {
  return (
    <PageContainer>
      <HistoryPage searchParams={searchParams} />
    </PageContainer>
  );
}
