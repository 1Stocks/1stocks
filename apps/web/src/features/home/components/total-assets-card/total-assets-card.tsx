"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatNumber, formatRupiah } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import type { DateRangePreset, HomeDashboardData } from "@/types/home.types";
import { AssetAreaChart } from "./components/asset-area-chart";
import { DateRangeDialog } from "./components/date-range-dialog";

const PRESET_OPTIONS: readonly Exclude<DateRangePreset, "custom">[] = [
  "24h",
  "7d",
  "30d",
  "90d",
  "1y",
];

export function TotalAssetsCard({
  data,
  range,
  customFrom,
  customTo,
  onSelectPreset,
  onApplyCustom,
}: {
  data: HomeDashboardData;
  range: DateRangePreset;
  customFrom: string;
  customTo: string;
  onSelectPreset: (preset: Exclude<DateRangePreset, "custom">) => void;
  onApplyCustom: (from: string, to: string) => void;
}) {
  const t = useTranslations("home");
  const locale = useActiveLocale();
  const [dateDialogOpen, setDateDialogOpen] = useState(false);
  const cashOnly = data.sharesHeld === 0;
  const totalIdr = cashOnly ? data.rupiahBalanceIdr : data.totalAssetsIdr;
  const stockIdr = cashOnly ? 0 : data.stockValueIdr;
  const isProfit = data.pnlIdr >= 0;
  const sign = isProfit ? "+" : "−";
  const pnl = formatRupiah(Math.abs(data.pnlIdr), locale);
  const pct = formatNumber(Math.abs(data.pnlPct), locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const rangeLabel =
    range === "custom" ? `${customFrom} – ${customTo}` : t(`dateRange.presets.${range}`);
  const shares = formatNumber(data.sharesHeld, locale, {
    minimumFractionDigits: 4,
    maximumFractionDigits: 4,
  });

  return (
    <>
      <section className="grid gap-2" aria-labelledby="total-aset">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="grid gap-1">
            <h2
              id="total-aset"
              className="text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase"
            >
              {t("totalAssets")}
            </h2>
            <p className="text-[40px] leading-none font-semibold tracking-tight text-foreground tabular-nums">
              {formatRupiah(totalIdr, locale)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 pt-6">
            <Button variant="secondary" nativeButton={false} render={<Link href="/deposit" />}>
              {t("deposit")}
            </Button>
            <Button
              variant="secondary"
              nativeButton={false}
              render={<Link href={data.featuredStock.href} />}
            >
              {t("buyApple")}
            </Button>
            <Button variant="secondary" nativeButton={false} render={<Link href="/withdraw" />}>
              {t("withdraw")}
            </Button>
          </div>
        </div>

        {cashOnly ? null : (
          <div className="flex flex-wrap items-center gap-2">
            <p className={cn("text-sm tabular-nums", isProfit ? "text-success" : "text-destructive")}>
              {sign}
              {pnl} ({sign}
              {pct}%)
            </p>
            <span className="text-sm text-muted-foreground">
              · {t("rangeTrailing", { range: rangeLabel })}
            </span>
          </div>
        )}

        <div className="flex">
          <DropdownMenu>
            <DropdownMenuTrigger className="inline-flex h-[27px] items-center gap-1 rounded-lg border border-white/10 bg-card px-2 text-xs text-foreground">
              <span>{rangeLabel}</span>
              <ChevronDown className="size-3.5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-44 border-white/8 bg-card">
              {PRESET_OPTIONS.map((preset) => (
                <DropdownMenuItem
                  key={preset}
                  onClick={() => onSelectPreset(preset)}
                  className={cn(range === preset && "bg-secondary")}
                >
                  {t(`dateRange.presets.${preset}`)}
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setDateDialogOpen(true)}>
                {t("dateRange.customOption")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <AssetAreaChart
          data={
            cashOnly
              ? [
                  { time: "2026-01-01T00:00:00.000Z", valueIdr: data.rupiahBalanceIdr, valueUsd: 0 },
                  { time: "2026-01-02T00:00:00.000Z", valueIdr: data.rupiahBalanceIdr, valueUsd: 0 },
                ]
              : data.history
          }
          currency="IDR"
          isProfit={isProfit}
          height={196}
        />

        <div className="mt-20 grid gap-3 pt-2 sm:grid-cols-3">
          <Stat label={t("rupiahBalance")} value={formatRupiah(data.rupiahBalanceIdr, locale)} />
          <Stat label={t("stockValue")} value={formatRupiah(stockIdr, locale)} />
          <Stat
            label={t("stockHeld", { name: data.featuredStock.name })}
            value={`${shares} ${t("sharesUnit")}`}
          />
        </div>
      </section>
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

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1">
      <p className="text-[11px] font-medium tracking-[0.12em] text-muted-foreground uppercase">
        {label}
      </p>
      <p className="text-sm font-semibold text-foreground tabular-nums">{value}</p>
    </div>
  );
}
