import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageContainer } from "@/components/layout/page-container";
import { PortfolioPage } from "@/features/portfolio";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("portfolio") };
}

export default function PortfolioRoute() {
  return (
    <PageContainer>
      <PortfolioPage />
    </PageContainer>
  );
}
