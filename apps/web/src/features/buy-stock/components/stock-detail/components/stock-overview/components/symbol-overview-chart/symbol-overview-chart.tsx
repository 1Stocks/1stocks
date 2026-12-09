"use client";

import { useEffect, useRef, useState } from "react";
import { useActiveLocale } from "@/i18n/use-locale";
import { Skeleton } from "@/components/ui/skeleton";

const WIDGET_SRC = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";

export type ChartStyle = "area" | "candle";
export type ChartRange = "1D" | "5D" | "1M" | "3M" | "12M";

const RANGE_CONFIG: Record<ChartRange, { interval: string; range: string }> = {
  "1D": { interval: "5", range: "1D" },
  "5D": { interval: "15", range: "5D" },
  "1M": { interval: "60", range: "1M" },
  "3M": { interval: "D", range: "3M" },
  "12M": { interval: "D", range: "12M" },
};

const STYLE_CODE: Record<ChartStyle, string> = {
  area: "3",
  candle: "1",
};

function themeColor(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function resolvedChannels(name: string) {
  const probe = document.createElement("span");
  probe.style.color = themeColor(name) || `var(${name})`;
  document.body.append(probe);
  const computed = getComputedStyle(probe).color;
  probe.remove();
  const match = computed.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/);
  if (!match) return null;
  return {
    r: Math.round(Number(match[1])),
    g: Math.round(Number(match[2])),
    b: Math.round(Number(match[3])),
  };
}

function hexColor(channels: { r: number; g: number; b: number }, alpha?: number) {
  const part = (value: number) => value.toString(16).padStart(2, "0");
  const base = `${part(channels.r)}${part(channels.g)}${part(channels.b)}`;
  if (alpha === undefined) return `#${base}`;
  return `#${base}${part(Math.round(alpha * 255))}`;
}

function seriesOverrides(chartStyle: ChartStyle) {
  if (chartStyle !== "area") return undefined;
  const primary = resolvedChannels("--primary");
  if (!primary) return undefined;
  const line = hexColor(primary);
  return {
    "mainSeriesProperties.lineStyle.color": line,
    "mainSeriesProperties.areaStyle.linecolor": line,
    "mainSeriesProperties.areaStyle.color1": hexColor(primary, 0.28),
    "mainSeriesProperties.areaStyle.color2": hexColor(primary, 0.02),
  };
}

/**
 * TradingView Advanced Chart. Our period and Area/Candle controls remount the
 * widget with `range`, `interval`, and `style` because the embed reads config once.
 * https://www.tradingview.com/widget-docs/widgets/charts/advanced-chart/
 */
export function SymbolOverviewChart({
  symbol,
  chartStyle,
  range,
  label,
}: {
  symbol: string;
  chartStyle: ChartStyle;
  range: ChartRange;
  label: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const locale = useActiveLocale();
  const [ready, setReady] = useState(false);
  const config = RANGE_CONFIG[range];

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    setReady(false);

    const widget = document.createElement("div");
    widget.className = "tradingview-widget-container__widget";
    widget.style.height = "100%";
    widget.style.width = "100%";
    const script = document.createElement("script");
    script.src = WIDGET_SRC;
    script.async = true;
    script.type = "text/javascript";
    script.innerHTML = JSON.stringify({
      autosize: true,
      symbol,
      interval: config.interval,
      range: config.range,
      timezone: "America/New_York",
      theme: "dark",
      style: STYLE_CODE[chartStyle],
      locale: locale === "id" ? "id" : "en",
      backgroundColor: themeColor("--background"),
      gridColor: themeColor("--border"),
      hide_top_toolbar: true,
      hide_side_toolbar: true,
      hide_legend: true,
      allow_symbol_change: false,
      save_image: false,
      calendar: false,
      hide_volume: true,
      withdateranges: false,
      overrides: seriesOverrides(chartStyle),
      support_host: "https://www.tradingview.com",
    });

    container.append(widget, script);
    const observer = new MutationObserver(() => {
      if (container.querySelector("iframe")) setReady(true);
    });
    observer.observe(container, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      container.replaceChildren();
    };
  }, [chartStyle, config.interval, config.range, locale, symbol]);

  return (
    <div className="relative h-full min-h-[220px] w-full max-w-full min-w-0" aria-label={label}>
      {ready ? null : <Skeleton className="absolute inset-0 h-full w-full rounded-lg" />}
      <div
        ref={containerRef}
        className="tradingview-widget-container h-full w-full overflow-hidden rounded-lg"
      />
    </div>
  );
}
