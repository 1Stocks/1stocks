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
      className="grid gap-3 rounded-xl border border-border bg-card p-4"
      aria-label={chartLabel}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ToggleGroup
          value={[range]}
          onValueChange={(group) => {
            const next = group.at(-1);
            const match = RANGES.find((item) => item.id === next);
            if (match) onRange(match.id);
          }}
          spacing={0}
          variant="outline"
          size="sm"
          aria-label={t("trade.periodsLabel")}
        >
          {RANGES.map((item) => (
            <ToggleGroupItem key={item.id} value={item.id} className="px-3">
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
          variant="outline"
          size="sm"
          aria-label={t("trade.styleLabel")}
        >
          <ToggleGroupItem value="area">{t("trade.area")}</ToggleGroupItem>
          <ToggleGroupItem value="candle">{t("trade.candle")}</ToggleGroupItem>
        </ToggleGroup>
      </div>
      {tradingViewSymbol ? (
        <SymbolOverviewChart
          symbol={tradingViewSymbol}
          chartStyle={chartStyle}
          range={range}
          label={chartLabel}
        />
      ) : (
        <Skeleton
          className="h-[420px] w-full rounded-lg"
          aria-label={t("trade.chartUnavailable")}
        />
      )}
      <p className="text-xs text-muted-foreground">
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
