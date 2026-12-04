"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { SparklineSvg } from "@/components/common/sparkline-svg";
import { StockLogo } from "@/components/common/stock-logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatNumber, formatRupiah, formatUsd } from "@/lib/formatters";
import type { CurrencyCode, FeaturedStock } from "@/types/home.types";

export function FeaturedStockCard({
  stock,
  currency,
}: {
  stock: FeaturedStock;
  currency: CurrencyCode;
}) {
  const t = useTranslations("home");
  const locale = useActiveLocale();
  const isPositive = stock.change24hPct >= 0;
  const priceLabel =
    currency === "USD"
      ? formatUsd(stock.priceUsd, locale)
      : formatRupiah(stock.priceIdr, locale);
  const changeFormatted = `${isPositive ? "+" : "-"}${formatNumber(
    Math.abs(stock.change24hPct),
    locale,
    { minimumFractionDigits: 2, maximumFractionDigits: 2 },
  )}%`;

  return (
    <Card className="border border-border bg-card/90" aria-labelledby="featured-stock-heading">
      <CardContent className="grid gap-4 pt-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <StockLogo symbol={stock.symbol} className="size-10" />
            <div className="min-w-0">
              <h2 id="featured-stock-heading" className="truncate text-base font-semibold">
                {stock.name}
              </h2>
              <p className="truncate text-xs text-muted-foreground">{stock.subtitle}</p>
            </div>
          </div>
          <SparklineSvg
            values={stock.sparkline}
            width={104}
            height={34}
            positive={isPositive}
            className="shrink-0"
          />
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-2xl font-semibold tracking-tight tabular-nums">{priceLabel}</span>
          <Badge
            variant="outline"
            className={
              isPositive
                ? "border-primary/40 bg-primary/10 text-primary tabular-nums"
                : "border-destructive/40 bg-destructive/10 text-destructive tabular-nums"
            }
          >
            {changeFormatted}
          </Badge>
        </div>

        <Button
          className="w-full font-semibold"
          size="lg"
          nativeButton={false}
          render={<Link href={stock.href} />}
        >
          {t("buyOrSell")}
        </Button>
      </CardContent>
    </Card>
  );
}
