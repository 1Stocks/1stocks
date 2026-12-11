import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { PageContainer } from "@/components/layout/page-container";
import { IssuerLogicPage } from "@/features/buy-stock/components/issuer-logic";
import { buildTradingProfile, findCatalogInstrument } from "@/server/trading-profile";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ symbol: string }>;
}): Promise<Metadata> {
  const t = await getTranslations("buyStock");
  const instrument = findCatalogInstrument((await params).symbol);
  return { title: instrument ? t("trade.why.title") : t("trade.loadFailedTitle") };
}

export default async function WhyTokenRoute({ params }: { params: Promise<{ symbol: string }> }) {
  const { symbol } = await params;
  const profile = buildTradingProfile(symbol);
  if (!profile) notFound();
  return (
    <PageContainer>
      <IssuerLogicPage profile={profile} />
    </PageContainer>
  );
}
