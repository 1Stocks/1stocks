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
  const instrument = findCatalogInstrument((await params).symbol);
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
  const instrument = findCatalogInstrument(symbol);
  if (!instrument) notFound();
  const side = (await searchParams).side === "sell" ? "sell" : "buy";
  const mockDevnet = mockDevnetEnabled();
  const demos = findSupportedStock(instrument.ticker)
    ? { AAPLx: demoBuyConfig("AAPLx"), AAPLon: demoBuyConfig("AAPLon") }
    : null;
  return (
    <BuyStockPage
      symbol={instrument.ticker}
      initialSide={mockDevnet ? "buy" : side}
      demos={demos}
      mockDevnet={mockDevnet}
    />
  );
}
