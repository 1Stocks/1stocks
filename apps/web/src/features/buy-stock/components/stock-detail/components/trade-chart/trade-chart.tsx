"use client";

import type { ReactNode } from "react";
import dynamic from "next/dynamic";
import { ChartArea, ChartCandlestick } from "lucide-react";
import { useTranslations } from "next-intl";
import { ExternalLink } from "@/components/common/external-link";
import { Skeleton } from "@/components/ui/skeleton";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import type { ChartRange, ChartStyle } from "../stock-overview/components/symbol-overview-chart";

const SymbolOverviewChart = dynamic(
  () =>
    import("../stock-overview/components/symbol-overview-chart").then(
      (mod) => mod.SymbolOverviewChart,
    ),
  { ssr: false, loading: () => <Skeleton className="h-[420px] w-full rounded-none" /> },
);

const RANGES = [
  { id: "1D", label: "day" },
  { id: "5D", label: "week" },
  { id: "1M", label: "month" },
  { id: "3M", label: "quarter" },
  { id: "12M", label: "year" },
] as const satisfies readonly {
  id: ChartRange;
  label: "day" | "week" | "month" | "quarter" | "year";
}[];

export function TradeChart({
  tradingViewSymbol,
  chartStyle,
  range,
  onStyle,
  onRange,
}: {
  tradingViewSymbol: string | null;
  chartStyle: ChartStyle;
  range: ChartRange;
  onStyle: (style: ChartStyle) => void;
  onRange: (range: ChartRange) => void;
}) {
  const t = useTranslations("buyStock");
  const chartLabel = t("trade.chartLabel");

  return (
    <section
      className="grid h-[465px] w-full max-w-full min-w-0 grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden rounded-xl border border-border-card bg-card px-0 pt-3 pb-4"
      aria-label={chartLabel}
    >
      <div className="flex w-full min-w-0 items-center justify-between gap-2 px-4 pb-3 sm:px-[19px]">
        <ToggleGroup
          value={[range]}
          onValueChange={(group) => {
            const next = group.at(-1);
            const match = RANGES.find((item) => item.id === next);
            if (match) onRange(match.id);
          }}
          spacing={1}
          className="min-w-0 gap-1 bg-transparent"
          aria-label={t("trade.periodsLabel")}
        >
          {RANGES.map((item) => {
            const full = t(`trade.periods.${item.label}`);
            return (
              <ToggleGroupItem
                key={item.id}
                value={item.id}
                aria-label={full}
                title={full}
                className="h-[29px] rounded-[7px] px-2 text-[12.5px] leading-[18.75px] font-normal text-muted-foreground aria-pressed:bg-secondary aria-pressed:text-foreground sm:px-3"
              >
                <span className="sm:hidden">{t(`trade.periods.${item.label}Short`)}</span>
                <span className="hidden sm:inline">{full}</span>
              </ToggleGroupItem>
            );
          })}
        </ToggleGroup>
        <TooltipProvider>
          <ToggleGroup
            value={[chartStyle]}
            onValueChange={(group) => {
              const next = group.at(-1);
              if (next === "area" || next === "candle") onStyle(next);
            }}
            spacing={0}
            className="h-[42px] shrink-0 rounded-[10px] bg-background p-1"
            aria-label={t("trade.styleLabel")}
          >
            <StyleToggle value="area" label={t("trade.area")}>
              <ChartArea className="size-4" aria-hidden />
            </StyleToggle>
            <StyleToggle value="candle" label={t("trade.candle")}>
              <ChartCandlestick className="size-4" aria-hidden />
            </StyleToggle>
          </ToggleGroup>
        </TooltipProvider>
      </div>
      <div className="min-h-0 w-full min-w-0 overflow-hidden">
        {tradingViewSymbol ? (
          <SymbolOverviewChart
            symbol={tradingViewSymbol}
            chartStyle={chartStyle}
            range={range}
            label={chartLabel}
          />
        ) : (
          <Skeleton
            className="h-full w-full rounded-none"
            aria-label={t("trade.chartUnavailable")}
          />
        )}
      </div>
      <p className="mt-4 min-w-0 px-4 text-xs leading-[18px] wrap-break-word text-muted-foreground sm:px-[19px]">
        {t("trade.chartHint")} {t("trade.chartUsdNote")}{" "}
        {tradingViewSymbol ? (
          <ExternalLink
            href={`https://www.tradingview.com/symbols/${tradingViewSymbol.replace(":", "-")}/`}
          >
            {t("trade.chartSource")}
          </ExternalLink>
        ) : null}
      </p>
    </section>
  );
}

function StyleToggle({
  value,
  label,
  children,
}: {
  value: ChartStyle;
  label: string;
  children: ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <ToggleGroupItem
            value={value}
            aria-label={label}
            className="h-[34px] rounded-[7px] px-2.5 aria-pressed:bg-secondary aria-pressed:text-foreground"
          />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
