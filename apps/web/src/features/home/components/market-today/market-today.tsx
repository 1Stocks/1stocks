"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { StockLogo } from "@/components/common/stock-logo";
import { MarketPriceSource } from "@/components/common/market-price-source";
import { MarketPriceValue } from "@/components/common/market-price-value";
import { Button } from "@/components/ui/button";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatNumber } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import { useMarketPrices } from "@/hooks/use-market-prices";
import type { MarketPrice } from "@/types/markets.types";
import market from "@/mocks/market-catalog-snapshot.json";
import styles from "../../home.module.css";

const stocks = market
  .filter(({ symbol }) => symbol !== "AAPL")
  .map(({ symbol, name }) => ({
    symbol,
    name,
    href: `/stocks/${symbol.toLowerCase()}`,
  }));
const fallbackSymbols = new Set(["TSLA", "NVDA", "MSFT", "GOOGL"]);

export function MarketToday() {
  const t = useTranslations("home");
  const priceFor = useMarketPrices();
  const rows = stocks
    .map((row) => ({ row, price: priceFor(row.symbol) }))
    .filter(({ row, price }) => price || fallbackSymbols.has(row.symbol))
    .sort(
      (a, b) =>
        (b.price ? Math.abs(b.price.changePct ?? 0) : -1) -
        (a.price ? Math.abs(a.price.changePct ?? 0) : -1),
    )
    .slice(0, 4);

  return (
    <section
      className="grid gap-4 rounded-2xl border border-white/8 bg-card p-6"
      aria-labelledby="market-today"
    >
      <div className="flex items-center justify-between">
        <h2 id="market-today" className="text-sm font-semibold text-foreground">
          {t("marketToday")}
        </h2>
        <Button
          variant="link"
          size="sm"
          nativeButton={false}
          render={<Link href="/markets" />}
          className="h-auto px-0"
        >
          {t("seeAll")}
        </Button>
      </div>
      <ul className={`grid ${styles.marketRows}`}>
        {rows.map(({ row, price }) => (
          <li key={row.symbol}>
            <MarketRow row={row} price={price} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function MarketRow({ row, price }: { row: (typeof stocks)[number]; price: MarketPrice | null }) {
  const locale = useActiveLocale();
  const up = (price?.changePct ?? 0) >= 0;
  const change =
    price?.changePct == null
      ? null
      : `${formatNumber(price.changePct, locale, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
          signDisplay: "exceptZero",
        })}%`;
  return (
    <Button
      variant="ghost"
      nativeButton={false}
      render={<Link href={row.href} />}
      className="h-12 w-full justify-between gap-3 rounded-lg px-0 py-4 font-normal hover:bg-secondary"
    >
      <span className="flex min-w-0 items-center gap-2.5">
        <StockLogo symbol={row.symbol} className="size-7" />
        <span className="min-w-0">
          <span className="block truncate text-[13px] leading-4 font-semibold text-foreground">
            {row.name}
          </span>
          <span className="block text-[11px] leading-3 text-muted-foreground">{row.symbol}</span>
        </span>
      </span>
      <span className="flex items-center gap-2">
        <span className="grid justify-items-end text-[13px] text-foreground tabular-nums">
          <MarketPriceValue price={price} />
          {price && price.source !== "demo" && (
            <span className="text-[10px] text-muted-foreground">
              <MarketPriceSource price={price} />
            </span>
          )}
        </span>
        {change && (
          <span
            className={cn(
              "rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums",
              up ? "bg-alert-success text-success" : "bg-alert-destructive text-destructive",
            )}
          >
            {change}
          </span>
        )}
      </span>
    </Button>
  );
}
