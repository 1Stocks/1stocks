"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Check, ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { MascotStatus } from "@/components/common/mascot-status";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatNumber, formatRupiah } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import type { DateRangePreset, HomeDashboardData } from "@/types/home.types";
import { AssetAreaChart } from "./components/asset-area-chart";
import { DateRangePicker } from "@/components/common/date-range-picker";

const PRESET_OPTIONS: readonly Exclude<DateRangePreset, "custom" | "90d">[] = [
  "24h",
  "7d",
  "30d",
  "1y",
];

export function TotalAssetsCard({
  data,
  range,
  customFrom,
  customTo,
  onSelectPreset,
  onApplyCustom,
  walletSnapshot = false,
  guidance,
}: {
  data: HomeDashboardData;
  range: DateRangePreset;
  customFrom: string;
  customTo: string;
  onSelectPreset: (preset: Exclude<DateRangePreset, "custom">) => void;
  onApplyCustom: (from: string, to: string) => void;
  walletSnapshot?: boolean;
  guidance?: ReactNode;
}) {
  const t = useTranslations("home");
  const locale = useActiveLocale();
  const product = useTranslations("product");
  const shown = (amount: number) =>
    walletSnapshot
      ? `${formatNumber(amount, locale, { maximumFractionDigits: 2 })} IDRX`
      : formatRupiah(amount, locale);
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
  const menuLabel =
    range === "custom" ? t("dateRange.customOption") : t(`dateRange.presets.${range}`);
  const rangeLabel =
    range === "custom"
      ? formatCustomRange(customFrom, customTo, locale)
      : t(`dateRange.presets.${range}`);
  const shares = formatNumber(data.sharesHeld, locale, {
    minimumFractionDigits: 4,
    maximumFractionDigits: 4,
  });

  return (
    <>
      <section
        className="grid min-w-0 content-start gap-4 rounded-xl border border-border bg-card bg-(image:--product-glow) p-5"
        aria-labelledby="total-aset"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="grid gap-1">
            <h2
              id="total-aset"
              className="text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase"
            >
              {t("totalAssets")}
            </h2>
            <p className="text-big-num text-foreground tabular-nums">{shown(totalIdr)}</p>
          </div>
          {!walletSnapshot && !cashOnly && (
            <DropdownMenu>
              <DropdownMenuTrigger className="inline-flex h-[29px] items-center gap-2 rounded-lg border border-white/10 bg-secondary px-3 text-[13px] text-foreground data-popup-open:border-primary">
                <span>{menuLabel}</span>
                <ChevronDown className="size-3" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-[168px]">
                {PRESET_OPTIONS.map((preset) => {
                  const selected = range === preset;
                  return (
                    <DropdownMenuItem
                      key={preset}
                      onClick={() => onSelectPreset(preset)}
                      className={cn(selected && "bg-secondary font-semibold text-primary")}
                    >
                      {t(`dateRange.presets.${preset}`)}
                      {selected ? <Check className="text-primary" /> : null}
                    </DropdownMenuItem>
                  );
                })}
                <DropdownMenuItem
                  onClick={() => setDateDialogOpen(true)}
                  className={cn(range === "custom" && "bg-secondary font-semibold text-primary")}
                >
                  {t("dateRange.customOption")}
                  {range === "custom" ? <Check className="text-primary" /> : null}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        {cashOnly || walletSnapshot ? null : (
          <div className="flex flex-wrap items-center gap-2">
            <p
              className={cn("text-sm tabular-nums", isProfit ? "text-success" : "text-destructive")}
            >
              {sign}
              {pnl} ({sign}
              {pct}%)
            </p>
            <span className="text-sm text-muted-foreground">
              · {range === "custom" ? rangeLabel : t("rangeTrailing", { range: rangeLabel })}
            </span>
            {range === "custom" && (
              <Button
                type="button"
                variant="link"
                className="h-auto px-0 text-sm"
                onClick={() => setDateDialogOpen(true)}
              >
                {t("dateRange.change")}
              </Button>
            )}
          </div>
        )}

        {guidance}
        {walletSnapshot && !guidance && (
          <p className="text-sm text-muted-foreground">{product("walletSnapshot")}</p>
        )}

        {!walletSnapshot && !guidance && (
          <AssetAreaChart
            data={
              cashOnly
                ? [
                    {
                      time: "2026-01-01T00:00:00.000Z",
                      valueIdr: data.rupiahBalanceIdr,
                      valueUsd: 0,
                    },
                    {
                      time: "2026-01-02T00:00:00.000Z",
                      valueIdr: data.rupiahBalanceIdr,
                      valueUsd: 0,
                    },
                  ]
                : data.history
            }
            currency="IDR"
            isProfit={isProfit}
            height={208}
          />
        )}

        <div className="grid grid-cols-3 gap-3 border-t border-border pt-4">
          <Stat label={t("rupiahBalance")} value={shown(data.rupiahBalanceIdr)} />
          <Stat label={t("stockValue")} value={shown(stockIdr)} />
          <Stat
            label={t("stockHeld", { name: data.featuredStock.name })}
            value={`${shares} ${t("sharesUnit")}`}
          />
        </div>
        {!guidance && (
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" nativeButton={false} render={<Link href="/deposit" />}>
              <MascotStatus variant="loading-hd" className="size-6" />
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
        )}
      </section>
      <DateRangePicker
        open={dateDialogOpen}
        onOpenChange={setDateDialogOpen}
        initialFrom={customFrom}
        initialTo={customTo}
        onApply={onApplyCustom}
        title={t("dateRange.title")}
        fromLabel={t("dateRange.from")}
        toLabel={t("dateRange.to")}
        cancelLabel={t("dateRange.cancel")}
        applyLabel={t("dateRange.apply")}
        errorText={(error) => t(`dateRange.errors.${error}`)}
      />
    </>
  );
}

function formatCustomRange(from: string, to: string, locale: string) {
  const formatted = new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  return `${formatIsoDate(from, formatted)} – ${formatIsoDate(to, formatted)}`;
}

function formatIsoDate(iso: string, formatted: Intl.DateTimeFormat) {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return iso;
  return formatted.format(new Date(year, month - 1, day));
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1">
      <p className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      <p className="text-sm text-foreground tabular-nums">{value}</p>
    </div>
  );
}
