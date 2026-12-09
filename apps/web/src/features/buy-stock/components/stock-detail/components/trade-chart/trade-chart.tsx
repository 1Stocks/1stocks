"use client";

import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { ExternalLink } from "@/components/common/external-link";
import { Skeleton } from "@/components/ui/skeleton";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { ChartRange, ChartStyle } from "../stock-overview/components/symbol-overview-chart";

const SymbolOverviewChart = dynamic(
  () =>
    import("../stock-overview/components/symbol-overview-chart").then(
      (mod) => mod.SymbolOverviewChart,
    ),
  { ssr: false, loading: () => <Skeleton className="h-[420px] w-full rounded-lg" /> },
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
      className="grid h-[465px] max-w-full min-w-0 gap-2 overflow-hidden rounded-xl border border-border-card bg-card p-[19px]"
      aria-label={chartLabel}
    >
      <div className="flex items-center justify-between gap-3">
        <ToggleGroup
          value={[range]}
          onValueChange={(group) => {
            const next = group.at(-1);
            const match = RANGES.find((item) => item.id === next);
            if (match) onRange(match.id);
          }}
          spacing={1}
          className="gap-1 bg-transparent"
          aria-label={t("trade.periodsLabel")}
        >
          {RANGES.map((item) => (
            <ToggleGroupItem
              key={item.id}
              value={item.id}
              className="h-[29px] rounded-[7px] px-3 text-[12.5px] leading-[18.75px] font-normal text-muted-foreground aria-pressed:bg-secondary aria-pressed:text-foreground"
            >
              {t(`trade.periods.${item.label}`)}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <ToggleGroup
          value={[chartStyle]}
          onValueChange={(group) => {
            const next = group.at(-1);
            if (next === "area" || next === "candle") onStyle(next);
          }}
          spacing={0}
          className="h-[42px] rounded-[10px] bg-background p-1"
          aria-label={t("trade.styleLabel")}
        >
          <ToggleGroupItem
            value="area"
            className="h-[34px] rounded-[7px] px-3 text-[13.5px] leading-5 font-semibold aria-pressed:bg-secondary aria-pressed:text-foreground"
          >
            {t("trade.area")}
          </ToggleGroupItem>
          <ToggleGroupItem
            value="candle"
            className="h-[34px] rounded-[7px] px-3 text-[13.5px] leading-5 font-semibold aria-pressed:bg-secondary aria-pressed:text-foreground"
          >
            {t("trade.candle")}
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
      <div className="min-h-0 flex-1">
        {tradingViewSymbol ? (
          <SymbolOverviewChart
            symbol={tradingViewSymbol}
            chartStyle={chartStyle}
            range={range}
            label={chartLabel}
          />
        ) : (
          <Skeleton className="h-full w-full rounded-lg" aria-label={t("trade.chartUnavailable")} />
        )}
      </div>
      <p className="text-xs leading-[18px] text-muted-foreground">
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
