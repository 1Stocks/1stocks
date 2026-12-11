"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { StockLogo } from "@/components/common/stock-logo";
import { xstocksTokenLogo } from "@/features/buy-stock/model/stock-logo-url";
import { Button } from "@/components/ui/button";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatNumber, formatRupiah } from "@/lib/formatters";
import { cn } from "@/lib/utils";
const ROWS = [
  { symbol: "TSLA", token: "TSLAx", name: "Tesla", priceIdr: 6_893_933, changePct: 2.14 },
  { symbol: "NVDA", token: "NVDAx", name: "NVIDIA", priceIdr: 2_311_187, changePct: -7.81 },
  { symbol: "MSFT", token: "MSFTx", name: "Microsoft", priceIdr: 7_492_500, changePct: -3.66 },
  { symbol: "GOOGL", token: "GOOGLx", name: "Alphabet", priceIdr: 4_751_744, changePct: -2.17 },
] as const;

export function MarketToday() {
  const t = useTranslations("home");
  const rows = ROWS.map((row) => ({ ...row, href: `/markets?q=${row.symbol}` }));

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
      <ul className="grid">
        {rows.map((row) => (
          <li key={row.symbol}>
            <MarketRow row={row} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function MarketRow({
  row,
}: {
  row: {
    symbol: string;
    token: string;
    name: string;
    priceIdr: number;
    changePct: number;
    href: string;
  };
}) {
  const locale = useActiveLocale();
  const up = row.changePct >= 0;
  const change = `${up ? "+" : "−"}${formatNumber(Math.abs(row.changePct), locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}%`;
  return (
    <Button
      variant="ghost"
      nativeButton={false}
      render={<Link href={row.href} />}
      className="h-12 w-full justify-between gap-3 rounded-lg px-0 py-4 font-normal hover:bg-secondary"
    >
      <span className="flex min-w-0 items-center gap-2.5">
        <StockLogo
          symbol={row.token}
          name={row.name}
          src={xstocksTokenLogo(row.token)}
          size={28}
          className="size-7"
        />
        <span className="min-w-0">
          <span className="block truncate text-[13px] leading-4 font-semibold text-foreground">
            {row.name}
          </span>
          <span className="block text-[11px] leading-3 text-muted-foreground">{row.symbol}</span>
        </span>
      </span>
      <span className="flex items-center gap-2">
        <span className="text-[13px] text-foreground tabular-nums">
          {formatRupiah(row.priceIdr, locale)}
        </span>
        <span
          className={cn(
            "rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums",
            up ? "bg-alert-success text-success" : "bg-alert-destructive text-destructive",
          )}
        >
          {change}
        </span>
      </span>
    </Button>
  );
}
