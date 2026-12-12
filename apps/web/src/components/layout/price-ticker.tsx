"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type WheelEvent } from "react";
import { useTranslations } from "next-intl";
import { MarketPriceSource } from "@/components/common/market-price-source";
import { MarketPriceValue } from "@/components/common/market-price-value";
import { StockLogo } from "@/components/common/stock-logo";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatNumber } from "@/lib/formatters";
import { useMarketPrices } from "@/hooks/use-market-prices";
import { cn } from "@/lib/utils";
import type { MarketPrice } from "@/types/markets.types";

const symbols = ["AAPL", "TSLA", "NVDA", "MSFT", "GOOGL", "AMZN", "META"];

function TickerTrack({
  duplicate = false,
  quotes,
}: {
  duplicate?: boolean;
  quotes: { symbol: string; price: MarketPrice | null }[];
}) {
  const locale = useActiveLocale();
  return (
    <div
      aria-hidden={duplicate || undefined}
      className={cn(
        "flex shrink-0 items-center gap-2.5 pr-6 whitespace-nowrap",
        duplicate && "motion-reduce:hidden",
      )}
    >
      {quotes.map(({ symbol, price }) => (
        <Link
          key={symbol}
          href={`/stocks/${symbol.toLowerCase()}`}
          tabIndex={duplicate ? -1 : undefined}
          className="inline-flex shrink-0 items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
        >
          <StockLogo symbol={symbol} className="size-5" />
          <span className="font-semibold text-foreground">{symbol}</span>
          <span className="font-mono text-foreground tabular-nums" data-reference-price={symbol}>
            <MarketPriceValue price={price} currency="USD" />
          </span>
          {price?.changePct != null && (
            <span
              className={cn(
                "font-mono font-medium tabular-nums",
                price.changePct >= 0 ? "text-primary" : "text-destructive",
              )}
            >
              {formatNumber(price.changePct, locale, {
                maximumFractionDigits: 2,
                signDisplay: "exceptZero",
              })}
              %
            </span>
          )}
          {price && price.source !== "demo" && (
            <span className="text-[10px]">
              <MarketPriceSource price={price} />
            </span>
          )}
          <span aria-hidden className="ml-2 h-3.5 w-px bg-white/12" />
        </Link>
      ))}
    </div>
  );
}

export function PriceTicker() {
  const t = useTranslations("navigation");
  const priceFor = useMarketPrices();
  const quotes = symbols.map((symbol) => ({ symbol, price: priceFor(symbol) }));
  const regionRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const [copies, setCopies] = useState(2);

  useEffect(() => {
    const region = regionRef.current;
    const firstTrack = stripRef.current?.firstElementChild;
    if (!region || !firstTrack) return;

    const observer = new ResizeObserver(() => {
      const trackWidth = firstTrack.getBoundingClientRect().width;
      if (trackWidth > 0) {
        // After the first track moves off-screen, the remaining copies must fill the viewport.
        setCopies(Math.max(2, Math.ceil(region.clientWidth / trackWidth) + 1));
      }
    });
    observer.observe(region);
    observer.observe(firstTrack);
    return () => observer.disconnect();
  }, []);

  function handleWheel(event: WheelEvent<HTMLDivElement>) {
    if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
      event.preventDefault();
      event.currentTarget.scrollLeft += event.deltaY;
    }
  }

  return (
    <div
      ref={regionRef}
      role="region"
      aria-label={t("stockTicker")}
      onWheel={handleWheel}
      className="ticker-marquee-group relative no-scrollbar flex min-h-10 w-full min-w-0 items-center overflow-x-auto border-b border-border bg-background/60 px-3 py-1.5 text-xs sm:px-5"
    >
      <div
        ref={stripRef}
        className="animate-ticker-marquee flex w-max shrink-0 items-center"
        style={{ "--ticker-copies": copies } as CSSProperties}
      >
        {Array.from({ length: copies }, (_, index) => (
          <TickerTrack key={index} duplicate={index > 0} quotes={quotes} />
        ))}
      </div>
    </div>
  );
}
