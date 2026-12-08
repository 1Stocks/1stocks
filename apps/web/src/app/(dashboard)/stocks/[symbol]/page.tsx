import { demoBuyConfig } from "@/server/devnet-buy-config";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { catalog } from "@1stocks/asset-catalog/catalog";
import { findSupportedStock } from "@1stocks/asset-catalog/supported-stocks";
import { BuyStockPage } from "@/features/buy-stock";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ symbol: string }>;
}): Promise<Metadata> {
  const t = await getTranslations("metadata");
  const stock = findSupportedStock((await params).symbol);
  const item = stock ? catalog.find((entry) => entry.id === stock.catalogId) : undefined;
  return {
    title: item ? t("stock", { name: item.name, ticker: item.ticker }) : t("fallback"),
  };
}

export default async function StockRoute({ params }: { params: Promise<{ symbol: string }> }) {
  const { symbol } = await params;
  const stock = findSupportedStock(symbol);
  if (!stock) notFound();
  return (
    <BuyStockPage
      symbol={stock.symbol}
      demos={{ AAPLx: demoBuyConfig("AAPLx"), AAPLon: demoBuyConfig("AAPLon") }}
    />
  );
}
