"use client";

import Link from "next/link";
import type { WheelEvent } from "react";
import { useTranslations } from "next-intl";
import { StockLogo } from "@/components/common/stock-logo";
import { xstocksTokenLogo } from "@/features/buy-stock/model/stock-logo-url";
import { cn } from "@/lib/utils";

const TICKER_ITEMS = [
  {
    symbol: "AAPL",
    logo: xstocksTokenLogo("AAPLx"),
    priceUsd: "$351.80",
    change: "+0,91%",
    available: true,
    href: "/stocks/aapl",
  },
  { symbol: "TSLA", logo: xstocksTokenLogo("TSLAx"), available: false, href: "/markets?q=TSLA" },
  { symbol: "NVDA", logo: xstocksTokenLogo("NVDAx"), available: false, href: "/markets?q=NVDA" },
  { symbol: "MSFT", logo: xstocksTokenLogo("MSFTx"), available: false, href: "/markets?q=MSFT" },
  {
    symbol: "GOOGL",
    logo: xstocksTokenLogo("GOOGLx"),
    available: false,
    href: "/markets?q=GOOGL",
  },
  { symbol: "AMZN", logo: xstocksTokenLogo("AMZNx"), available: false, href: "/markets?q=AMZN" },
  { symbol: "META", logo: xstocksTokenLogo("METAx"), available: false, href: "/markets?q=META" },
] as const;

function TickerTrack({
  comingSoonLabel,
  duplicate = false,
}: {
  comingSoonLabel: string;
  duplicate?: boolean;
}) {
  return (
    <div
      aria-hidden={duplicate || undefined}
      className={cn(
        "flex shrink-0 items-center gap-2.5 pr-6 whitespace-nowrap",
        duplicate && "motion-reduce:hidden",
      )}
    >
      {TICKER_ITEMS.map((item) => (
        <Link
          key={item.symbol}
          href={item.href}
          tabIndex={duplicate ? -1 : undefined}
          className="inline-flex shrink-0 items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
        >
          <StockLogo
            symbol={item.symbol}
            src={item.logo}
            className="size-5 bg-white [&_img]:object-contain [&_img]:p-0.5"
          />
          <span className="font-semibold text-foreground">{item.symbol}</span>
          {item.available ? (
            <>
              <span className="text-foreground tabular-nums">{item.priceUsd}</span>
              <span className="font-medium text-primary tabular-nums">{item.change}</span>
            </>
          ) : (
            <span className="text-muted-foreground/80">{comingSoonLabel}</span>
          )}
          <span aria-hidden className="ml-2 h-3.5 w-px bg-white/12" />
        </Link>
      ))}
    </div>
  );
}

export function PriceTicker() {
  const t = useTranslations("navigation");
  const comingSoonLabel = t("comingSoon");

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
        <TickerTrack comingSoonLabel={comingSoonLabel} />
        <TickerTrack comingSoonLabel={comingSoonLabel} duplicate />
      </div>
    </div>
  );
}
