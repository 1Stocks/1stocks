"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { ExchangeLogo } from "@/components/common/exchange-logo";
import { StockLogo } from "@/components/common/stock-logo";
import { Button } from "@/components/ui/button";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatNumber, formatRupiah } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import type { AssetHistoryPoint, FeaturedStock } from "@/types/home.types";

const card = "rounded-2xl border border-border bg-card p-6";

export function FeaturedStockCard({
  stock,
  series,
}: {
  stock: FeaturedStock;
  series: AssetHistoryPoint[];
}) {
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
          <StockLogo
            symbol={stock.symbol}
            name={stock.name}
            src={stock.logoUrl}
            size={36}
            className="size-9"
          />
          <div className="min-w-0">
            <h2
              id="featured-stock-heading"
              className="truncate text-sm font-semibold text-foreground"
            >
              {stock.name}
            </h2>
            <p className="flex min-w-0 items-center gap-1 truncate text-[11px] text-muted-foreground">
              <ExchangeLogo code="NASDAQ" name="Nasdaq" size={12} />
              <span className="truncate">NASDAQ: {stock.symbol}</span>
            </p>
          </div>
        </div>
        <Sparkline points={series} up={up} />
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

function Sparkline({ points, up }: { points: AssetHistoryPoint[]; up: boolean }) {
  const values = points.slice(-24).map((point) => point.valueIdr);
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const w = 88;
  const h = 32;
  const d = values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * w;
      const y = h - ((value - min) / span) * (h - 4) - 2;
      return `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      aria-hidden
      className={cn("shrink-0", up ? "text-primary" : "text-destructive")}
    >
      <path d={d} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}
