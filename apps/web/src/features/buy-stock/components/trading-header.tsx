"use client";

import Link from "next/link";
import { quotedStock } from "@1stocks/shared";
import { findSupportedStock } from "@1stocks/asset-catalog/supported-stocks";
import { useTranslations } from "next-intl";
import { BackLink } from "@/components/common/back-link";
import { PageHeader } from "@/components/common/page-header";
import { StockLogo } from "@/components/common/stock-logo";
import { Button } from "@/components/ui/button";

export function TradingHeader() {
  const t = useTranslations("buyStock");
  const catalogId = findSupportedStock(quotedStock.ticker)?.catalogId;
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <BackLink href="/markets">{t("backToMarkets")}</BackLink>
        {catalogId ? (
          <Button
            variant="link"
            nativeButton={false}
            render={<Link href={`/markets/${catalogId}`} />}
          >
            {t("issuerCatalog")}
          </Button>
        ) : null}
      </div>
      <PageHeader
        title={
          <span className="inline-flex items-center gap-3">
            <StockLogo symbol={quotedStock.ticker} />
            {t("company")}
          </span>
        }
        description={t("productCount", {
          ticker: quotedStock.ticker,
          count: quotedStock.buyTokens.length,
        })}
      />
    </div>
  );
}

export function BuyPanelHeading() {
  const t = useTranslations("buyStock");
  return (
    <div className="grid gap-1">
      <h2 className="text-lg font-semibold text-primary">{t("buyAction")}</h2>
      <p className="text-xs text-muted-foreground">{t("sellUnavailable")}</p>
    </div>
  );
}
