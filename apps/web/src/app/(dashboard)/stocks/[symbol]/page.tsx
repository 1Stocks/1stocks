import { PageContainer } from "@/components/layout/page-container";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { findSupportedStock } from "@1stocks/asset-catalog/supported-stocks";
import { demoBuyConfig } from "@/server/devnet-buy-config";
import { BuyStockPage } from "@/features/buy-stock";
import { findCatalogInstrument } from "@/server/trading-profile";
import { mockDevnetEnabled } from "@/server/mock-trading/devnet-config";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ symbol: string }>;
}): Promise<Metadata> {
  const t = await getTranslations("metadata");
  const symbol = (await params).symbol;
  const instrument = findCatalogInstrument(symbol);
  return {
    title: instrument
      ? t("stock", { name: instrument.name, ticker: instrument.ticker })
      : t("fallback"),
  };
}

export default async function StockRoute({
  params,
  searchParams,
}: {
  params: Promise<{ symbol: string }>;
  searchParams: Promise<{ side?: string }>;
}) {
  const { symbol } = await params;
  const query = await searchParams;
  const side = query.side === "sell" ? "sell" : "buy";
  const supported = findSupportedStock(symbol);
  const instrument = findCatalogInstrument(symbol);
  if (!instrument) notFound();
  const mockDevnet = Boolean(supported && mockDevnetEnabled());
  const demos = supported
    ? { AAPLx: demoBuyConfig("AAPLx"), AAPLon: demoBuyConfig("AAPLon") }
    : null;
  return (
    <PageContainer>
      <BuyStockPage
        symbol={instrument.ticker}
        initialSide={side}
        demos={demos}
        mockDevnet={mockDevnet}
      />
    </PageContainer>
  );
}
