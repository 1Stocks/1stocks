"use client";

import { useTranslations } from "next-intl";
import { StockLogo } from "@/components/common/stock-logo";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatNumber, formatRupiah, formatUsd } from "@/lib/formatters";
import type { TradingProfile } from "@/types/trading-profile.types";

export function PriceHeader({ profile }: { profile: TradingProfile }) {
  const t = useTranslations("buyStock");
  const locale = useActiveLocale();
  const change = profile.changePct;
  const positive = (change ?? 0) >= 0;

  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex items-center gap-3">
        <StockLogo symbol={profile.ticker} className="size-11" />
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{profile.displayName}</h1>
          <p className="text-sm text-muted-foreground">
            {profile.exchange ? `${profile.exchange}: ${profile.ticker}` : profile.ticker}
          </p>
        </div>
      </div>
      <div className="text-right">
        <p className="font-mono text-3xl font-semibold tabular-nums">
          {profile.referencePriceIdr === null
            ? t("trade.priceUnavailable")
            : formatRupiah(profile.referencePriceIdr, locale)}
        </p>
        <p
          className={`font-mono text-sm tabular-nums ${positive ? "text-success" : "text-destructive"}`}
        >
          {profile.referencePriceUsd === null ? null : formatUsd(profile.referencePriceUsd, locale)}
          {change === null
            ? null
            : ` ${positive ? "+" : ""}${formatNumber(change, locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`}
        </p>
      </div>
    </header>
  );
}
