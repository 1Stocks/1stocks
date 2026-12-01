"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { supportedStocks } from "@1stocks/asset-catalog/supported-stocks";
import { Badge } from "@/components/ui/badge";

const tickerStocks = supportedStocks.map((stock) => ({
  symbol: stock.symbol,
  href: `/stocks/${stock.symbol.toLowerCase()}`,
}));

export function PriceTicker() {
  const t = useTranslations("navigation");
  return (
    <div className="flex min-h-9 min-w-0 flex-wrap items-center gap-x-3 gap-y-1 border-b px-3 py-1.5 text-xs sm:px-4">
      {tickerStocks.map((stock) => (
        <Link key={stock.symbol} href={stock.href} className="font-medium hover:text-primary">
          {stock.symbol}
        </Link>
      ))}
      <Badge variant="brand">{t("previewAvailable")}</Badge>
      <Link href="/markets" className="ml-auto text-muted-foreground hover:text-primary">
        {t("viewMarkets")}
      </Link>
    </div>
  );
}
