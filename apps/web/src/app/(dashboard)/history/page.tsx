import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageContainer } from "@/components/layout/page-container";
import { HistoryPage } from "@/features/history";
import { DemoTradingPage } from "@/features/simulation";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("history") };
}

export default async function HistoryRoute({
  searchParams,
}: {
  searchParams: Promise<{ jenis?: string | string[]; demo?: string | string[] }>;
}) {
  const params = await searchParams;
  return (
    <PageContainer>
      {params.demo === "1" ? (
        <DemoTradingPage screen="history" />
      ) : (
        <HistoryPage jenis={params.jenis} />
      )}
    </PageContainer>
  );
}
