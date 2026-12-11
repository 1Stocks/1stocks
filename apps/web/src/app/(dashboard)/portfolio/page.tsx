import { PageContainer } from "@/components/layout/page-container";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PortfolioPage } from "@/features/portfolio";
import { DemoTradingPage } from "@/features/simulation";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("portfolio") };
}

export default async function PortfolioRoute({
  searchParams,
}: {
  searchParams: Promise<{ demo?: string }>;
}) {
  const demo = (await searchParams).demo === "1";
  return (
    <PageContainer>
      {demo ? <DemoTradingPage screen="portfolio" /> : <PortfolioPage />}
    </PageContainer>
  );
}
