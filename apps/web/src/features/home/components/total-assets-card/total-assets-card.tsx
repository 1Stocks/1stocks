"use client";

import Link from "next/link";
import { useState } from "react";
import { Calendar, ChevronDown, Compass } from "lucide-react";
import { useTranslations } from "next-intl";
import { StatCard } from "@/components/common/stat-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatNumber, formatRupiah, formatUsd } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import type { CurrencyCode, DateRangePreset, HomeDashboardData } from "@/types/home.types";
import { AssetAreaChart } from "./components/asset-area-chart";
import { DateRangeDialog } from "./components/date-range-dialog";

const PRESET_OPTIONS: readonly Exclude<DateRangePreset, "custom">[] = [
  "24h",
  "7d",
  "30d",
  "90d",
  "1y",
];

function formatMoney(amountIdr: number, currency: CurrencyCode, rate: number, locale: "id" | "en") {
  if (currency === "USD") {
    return formatUsd(amountIdr / rate, locale);
  }
  return formatRupiah(amountIdr, locale);
}

export function TotalAssetsCard({
  data,
  currency,
  onCurrencyChange,
  range,
  customFrom,
  customTo,
  onSelectPreset,
  onApplyCustom,
}: {
  data: HomeDashboardData;
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
  range: DateRangePreset;
  customFrom: string;
  customTo: string;
  onSelectPreset: (preset: Exclude<DateRangePreset, "custom">) => void;
  onApplyCustom: (from: string, to: string) => void;
}) {
  const t = useTranslations("home");
  const locale = useActiveLocale();
  const [dateDialogOpen, setDateDialogOpen] = useState(false);

  const isProfit = data.pnlIdr >= 0;
  const pnlSign = isProfit ? "+" : "-";
  const absPnlFormatted = formatMoney(
    Math.abs(data.pnlIdr),
    currency,
    data.usdToIdrRate,
    locale,
  );
  const pctFormatted = formatNumber(Math.abs(data.pnlPct), locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const rangeLabel =
    range === "custom" ? `${customFrom} – ${customTo}` : t(`dateRange.presets.${range}`);

  return (
    <>
      <Card
        className="border border-border bg-card/90"
        aria-labelledby="total-aset"
      >
        <CardHeader className="gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="grid gap-1.5">
              <div className="flex items-center gap-2.5">
                <h2
                  id="total-aset"
                  className="text-xs font-semibold tracking-wider text-muted-foreground uppercase"
                >
                  {t("totalAssets")}
                </h2>
                <ToggleGroup
                  value={[currency]}
                  onValueChange={(vals) => {
                    const next = vals.find((v) => v !== currency) ?? vals[0];
                    if (next === "IDR" || next === "USD") onCurrencyChange(next);
                  }}
                  variant="outline"
                  size="sm"
                  aria-label={t("currencyToggle")}
                >
                  <ToggleGroupItem value="IDR" className="h-6 px-2 text-[11px]">
                    IDR
                  </ToggleGroupItem>
                  <ToggleGroupItem value="USD" className="h-6 px-2 text-[11px]">
                    USD
                  </ToggleGroupItem>
                </ToggleGroup>
              </div>

              <CardTitle className="text-3xl font-semibold tracking-tight tabular-nums sm:text-4xl">
                {data.isEmptyAccount
                  ? t("noAssets")
                  : formatMoney(data.totalAssetsIdr, currency, data.usdToIdrRate, locale)}
              </CardTitle>

              {!data.isEmptyAccount ? (
                <p className="flex flex-wrap items-center gap-1.5 text-sm tabular-nums">
                  <span className={cn("font-medium", isProfit ? "text-primary" : "text-warning")}>
                    {pnlSign}
                    {absPnlFormatted} ({pnlSign}
                    {pctFormatted}%)
                  </span>
                  <span className="text-muted-foreground">· {t("rangeLast", { range: rangeLabel })}</span>
                </p>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="gap-1.5 border-border bg-background/60"
                    />
                  }
                >
                  <span>{rangeLabel}</span>
                  <ChevronDown className="size-3.5 text-muted-foreground" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48 border-border bg-card">
                  {PRESET_OPTIONS.map((preset) => (
                    <DropdownMenuItem
                      key={preset}
                      onClick={() => onSelectPreset(preset)}
                      className={cn(range === preset && "bg-accent text-foreground")}
                    >
                      {t(`dateRange.presets.${preset}`)}
                    </DropdownMenuItem>
                  ))}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setDateDialogOpen(true)}>
                    <Calendar className="mr-2 size-3.5" />
                    {t("dateRange.customOption")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {data.accountStatus !== "restricted_us_person" ? (
                <Button
                  size="sm"
                  variant="secondary"
                  nativeButton={false}
                  render={<Link href={data.featuredStock.href} />}
                >
                  {t("buyStock", { name: data.featuredStock.name })}
                </Button>
              ) : null}
            </div>
          </div>
        </CardHeader>

        <CardContent className="grid gap-5">
          {data.isEmptyAccount ? (
            <Empty className="border border-border/70 bg-background/30">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Compass />
                </EmptyMedia>
                <EmptyTitle>{t("exploreTitle")}</EmptyTitle>
                <EmptyDescription>{t("exploreBody")}</EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button variant="link" nativeButton={false} render={<Link href="/markets" />}>
                  {t("openMarkets")}
                </Button>
              </EmptyContent>
            </Empty>
          ) : (
            <AssetAreaChart data={data.history} currency={currency} isProfit={isProfit} />
          )}

          <div className="grid gap-3 border-t border-border/70 pt-4 sm:grid-cols-3">
            <StatCard
              label={t("rupiahBalance")}
              value={
                data.isEmptyAccount
                  ? "—"
                  : formatMoney(data.rupiahBalanceIdr, currency, data.usdToIdrRate, locale)
              }
            />
            <StatCard
              label={t("stockValue")}
              value={
                data.isEmptyAccount
                  ? "—"
                  : formatMoney(data.stockValueIdr, currency, data.usdToIdrRate, locale)
              }
            />
            <StatCard
              label={t("stockHeld", { name: data.featuredStock.name })}
              value={
                data.isEmptyAccount
                  ? "—"
                  : `${formatNumber(data.sharesHeld, locale, {
                      minimumFractionDigits: 4,
                      maximumFractionDigits: 4,
                    })} ${t("sharesUnit")}`
              }
            />
          </div>
        </CardContent>
      </Card>

      <DateRangeDialog
        open={dateDialogOpen}
        onOpenChange={setDateDialogOpen}
        initialFrom={customFrom}
        initialTo={customTo}
        onSelectPreset={onSelectPreset}
        onApplyCustom={onApplyCustom}
      />
    </>
  );
}
