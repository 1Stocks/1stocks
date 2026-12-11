"use client";

import Link from "next/link";
import type { WheelEvent } from "react";
import { useTranslations } from "next-intl";
import { StockLogo } from "@/components/common/stock-logo";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatNumber, formatUsd } from "@/lib/formatters";
import { featuredApple } from "@/mocks/home.mock";
import snapshot from "@/mocks/luthfi-market-snapshot.json";
import { cn } from "@/lib/utils";

const symbols = new Set(["AAPL", "TSLA", "NVDA", "MSFT", "GOOGL", "AMZN", "META"]);
const items = snapshot
  .filter(({ symbol }) => symbols.has(symbol))
  .map(({ symbol, usd, previous }) =>
    symbol === featuredApple.symbol
      ? { symbol, price: featuredApple.priceUsd, change: featuredApple.change24hPct }
      : { symbol, price: usd, change: (usd / previous - 1) * 100 },
  );

function TickerTrack({ duplicate = false }: { duplicate?: boolean }) {
  const locale = useActiveLocale();
  return (
    <div
      aria-hidden={duplicate || undefined}
      className={cn(
        "flex shrink-0 items-center gap-2.5 pr-6 whitespace-nowrap",
        duplicate && "motion-reduce:hidden",
      )}
    >
      {items.map(({ symbol, price, change }) => (
        <Link
          key={symbol}
          href={`/stocks/${symbol.toLowerCase()}`}
          tabIndex={duplicate ? -1 : undefined}
          className="inline-flex shrink-0 items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
        >
          <StockLogo symbol={symbol} className="size-5" />
          <span className="font-semibold text-foreground">{symbol}</span>
          <span className="font-mono text-foreground tabular-nums">{formatUsd(price, locale)}</span>
          <span
            className={cn(
              "font-mono font-medium tabular-nums",
              change >= 0 ? "text-primary" : "text-destructive",
            )}
          >
            {change >= 0 ? "+" : ""}
            {formatNumber(change, locale, { maximumFractionDigits: 2 })}%
          </span>
          <span aria-hidden className="ml-2 h-3.5 w-px bg-white/12" />
        </Link>
      ))}
    </div>
  );
}

export function PriceTicker() {
  const t = useTranslations("navigation");

  function handleWheel(event: WheelEvent<HTMLDivElement>) {
    if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
      event.preventDefault();
      event.currentTarget.scrollLeft += event.deltaY;
    }
  }

  return (
    <div
      role="region"
      aria-label={t("stockTicker")}
      onWheel={handleWheel}
      className="ticker-marquee-group relative no-scrollbar flex min-h-10 w-full min-w-0 items-center overflow-x-auto border-b border-border bg-background/60 px-3 py-1.5 text-xs sm:px-5"
    >
      <div className="animate-ticker-marquee flex w-max shrink-0 items-center">
        <TickerTrack />
        <TickerTrack duplicate />
      </div>
    </div>
  );
}
