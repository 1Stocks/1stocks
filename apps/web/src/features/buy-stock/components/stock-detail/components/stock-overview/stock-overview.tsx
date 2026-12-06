"use client";

import { issuerProfiles, quotedStock } from "@1stocks/shared";
import { useTranslations } from "next-intl";
import { DetailList, DetailRow } from "@/components/common/detail-list";
import { ExternalLink } from "@/components/common/external-link";
import { SymbolOverviewChart } from "./components/symbol-overview-chart";

export function StockOverview() {
  const t = useTranslations("buyStock");
  return (
    <div className="grid gap-5">
      <figure className="m-0 grid gap-3 border-b pb-5">
        <SymbolOverviewChart symbol="NASDAQ:AAPL" />
        <figcaption className="text-xs text-muted-foreground">
          {t.rich("chartCaption", {
            source: (chunks) => (
              <ExternalLink href="https://www.tradingview.com/symbols/NASDAQ-AAPL/">
                {chunks}
              </ExternalLink>
            ),
          })}
        </figcaption>
      </figure>
      <section className="grid gap-3 border-b pb-5" aria-labelledby="stock-terms">
        <h2 id="stock-terms" className="text-lg font-semibold">
          {t("aboutTitle")}
        </h2>
        <p className="text-sm text-muted-foreground">{t("aboutBody")}</p>
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          {quotedStock.buyTokens.map((token) => (
            <ExternalLink key={token} href={issuerProfiles[token].documentUrl}>
              {token}
            </ExternalLink>
          ))}
        </div>
      </section>
      <section className="grid gap-3" aria-labelledby="stock-market">
        <h2 id="stock-market" className="text-lg font-semibold">
          {t("summaryTitle")}
        </h2>
        <DetailList className="sm:grid-cols-3">
          <DetailRow label={t("referenceStock")} value={t("referenceValue")} />
          <DetailRow label={t("evaluatedProducts")} value={t("evaluatedValue")} />
          <DetailRow label={t("restrictedForIndonesia")} value="AAPLB" />
        </DetailList>
      </section>
    </div>
  );
}
