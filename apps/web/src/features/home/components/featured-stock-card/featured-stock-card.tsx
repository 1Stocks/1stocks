"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { SparklineSvg } from "@/components/common/sparkline-svg";
import styles from "../../home.module.css";
import { ExchangeLogo } from "@/components/common/exchange-logo";
import { StockLogo } from "@/components/common/stock-logo";
import { Button } from "@/components/ui/button";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatNumber, formatRupiah } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import type { FeaturedStock } from "@/types/home.types";

const card = "rounded-2xl border border-border bg-card p-6";

export function FeaturedStockCard({ stock }: { stock: FeaturedStock }) {
  const t = useTranslations("home");
  const locale = useActiveLocale();
  const up = stock.change24hPct >= 0;
  const change = `${up ? "+" : "−"}${formatNumber(Math.abs(stock.change24hPct), locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}%`;

  return (
    <section className={cn(card, "grid gap-3")} aria-labelledby="featured-stock-heading">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <StockLogo symbol={stock.symbol} src={stock.logoUrl} className="size-9" />
          <div className="min-w-0">
            <h2
              id="featured-stock-heading"
              className="truncate text-sm font-semibold text-foreground"
            >
              {stock.name}
            </h2>
            <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <ExchangeLogo code="NASDAQ" name="Nasdaq" size={12} />
              <span className="truncate">{t("appleSubtitle")}</span>
            </p>
          </div>
        </div>
        <SparklineSvg values={stock.sparkline} positive={up} className={styles.sparkline} />
      </div>
      <div className="flex items-center justify-between gap-3">
        <p className="text-[28px] leading-none font-semibold tracking-tight text-foreground tabular-nums">
          {formatRupiah(stock.priceIdr, locale)}
        </p>
        <span
          className={cn(
            "rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums",
            up ? "bg-alert-success text-success" : "bg-alert-destructive text-destructive",
          )}
        >
          {change}
        </span>
      </div>
      <Button
        nativeButton={false}
        render={<Link href={stock.href} />}
        className="h-[45px] w-full rounded-[10px]"
      >
        {t("buyOrSell")}
      </Button>
    </section>
  );
}
