"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { StockLogo } from "@/components/common/stock-logo";

const TICKER_ITEMS = [
  { symbol: "AAPL", priceUsd: "$351.80", change: "+0,91%", available: true, href: "/stocks/aapl" },
  { symbol: "TSLA", available: false, href: "/markets?q=TSLA" },
  { symbol: "NVDA", available: false, href: "/markets?q=NVDA" },
  { symbol: "MSFT", available: false, href: "/markets?q=MSFT" },
  { symbol: "GOOGL", available: false, href: "/markets?q=GOOGL" },
  { symbol: "AMZN", available: false, href: "/markets?q=AMZN" },
  { symbol: "META", available: false, href: "/markets?q=META" },
] as const;

export function PriceTicker() {
  const t = useTranslations("navigation");
  return (
    <div className="flex min-h-10 w-full min-w-0 items-center gap-5 overflow-x-auto border-b border-border bg-background/60 px-3 py-1.5 text-xs whitespace-nowrap sm:px-5">
      {TICKER_ITEMS.map((item) => (
        <Link
          key={item.symbol}
          href={item.href}
          className="inline-flex shrink-0 items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
        >
          <StockLogo symbol={item.symbol} className="size-4" />
          <span className="font-semibold text-foreground">{item.symbol}</span>
          {item.available ? (
            <>
              <span className="text-foreground tabular-nums">{item.priceUsd}</span>
              <span className="font-medium text-primary tabular-nums">{item.change}</span>
            </>
          ) : (
            <span className="text-muted-foreground/80">{t("comingSoon")}</span>
          )}
        </Link>
      ))}
    </div>
  );
}
