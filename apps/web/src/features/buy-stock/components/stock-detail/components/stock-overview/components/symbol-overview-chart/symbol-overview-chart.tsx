"use client";

import { useEffect, useRef, useState } from "react";
import { useActiveLocale } from "@/i18n/use-locale";
import { Skeleton } from "@/components/ui/skeleton";

const AREA_SRC = "https://s3.tradingview.com/external-embedding/embed-widget-symbol-overview.js";
const CANDLE_SRC = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";

export type ChartStyle = "area" | "candle";
export type ChartRange = "1D" | "5D" | "1M" | "3M" | "12M";

const RANGE_CONFIG: Record<ChartRange, { interval: string; range: string }> = {
  "1D": { interval: "5", range: "1D" },
  "5D": { interval: "15", range: "5D" },
  "1M": { interval: "60", range: "1M" },
  "3M": { interval: "D", range: "3M" },
  "12M": { interval: "D", range: "12M" },
};

const CANDLE_STYLE = "1";

function themeColor(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

type Rgb = { r: number; g: number; b: number };

/** Paint a theme class, then read sRGB bytes. Handles oklch/hex/rgb computed colors. */
function channelsFromClass(className: string): Rgb | null {
  const probe = document.createElement("span");
  probe.className = className;
  probe.setAttribute("aria-hidden", "true");
  probe.style.position = "absolute";
  probe.style.width = "1px";
  probe.style.height = "1px";
  probe.style.pointerEvents = "none";
  document.body.append(probe);
  const painted = getComputedStyle(probe).backgroundColor;
  probe.remove();

  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.fillStyle = "black";
  context.fillRect(0, 0, 1, 1);
  context.fillStyle = painted;
  context.fillRect(0, 0, 1, 1);
  const [r, g, b, alpha] = context.getImageData(0, 0, 1, 1).data;
  if (alpha === 0 || (r === 0 && g === 0 && b === 0)) return null;
  return { r, g, b };
}

function rgbaColor(channels: Rgb, alpha: number) {
  return `rgba(${channels.r}, ${channels.g}, ${channels.b}, ${alpha})`;
}

function areaSettings(symbol: string, range: ChartRange, locale: string) {
  const primary = channelsFromClass("bg-primary");
  return {
    symbols: [[`${symbol}|${range}`]],
    chartOnly: true,
    width: "100%",
    height: "100%",
    locale,
    colorTheme: "dark",
    autosize: true,
    showVolume: false,
    showMA: false,
    hideDateRanges: true,
    hideMarketStatus: true,
    hideSymbolLogo: true,
    scalePosition: "right",
    scaleMode: "Normal",
    chartType: "area",
    lineWidth: 2,
    ...(primary
      ? {
          lineColor: rgbaColor(primary, 1),
          topColor: rgbaColor(primary, 0.28),
          bottomColor: rgbaColor(primary, 0.02),
        }
      : {}),
    backgroundColor: themeColor("--background"),
    gridLineColor: themeColor("--border"),
  };
}

function candleSettings(symbol: string, range: ChartRange, locale: string) {
  const config = RANGE_CONFIG[range];
  return {
    autosize: true,
    width: "100%",
    height: "100%",
    symbol,
    interval: config.interval,
    range: config.range,
    timezone: "America/New_York",
    theme: "dark",
    style: CANDLE_STYLE,
    locale,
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
    support_host: "https://www.tradingview.com",
  };
}

function lockWidgetBox(container: HTMLElement) {
  const apply = () => {
    if (container.style.width !== "100%") container.style.width = "100%";
    if (container.style.maxWidth !== "100%") container.style.maxWidth = "100%";
    const iframe = container.querySelector("iframe");
    if (!(iframe instanceof HTMLIFrameElement)) return;
    if (iframe.style.width !== "100%") iframe.style.width = "100%";
    if (iframe.style.maxWidth !== "100%") iframe.style.maxWidth = "100%";
  };
  apply();
  const observer = new MutationObserver(apply);
  observer.observe(container, { attributes: true, attributeFilter: ["style"], subtree: true });
  return observer;
}

/**
 * Area charts use the symbol-overview embed. Its lineColor, topColor, and
 * bottomColor are painted by the widget. The advanced-chart embed forwards
 * mainSeriesProperties overrides in the iframe URL, then still draws the
 * default blue area series. Candles stay on the advanced chart.
 * https://www.tradingview.com/widget-docs/widgets/charts/symbol-overview/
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
  const widgetLocale = locale === "id" ? "id" : "en";

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    setReady(false);

    const widget = document.createElement("div");
    widget.className = "tradingview-widget-container__widget";
    widget.style.height = "100%";
    widget.style.width = "100%";
    widget.style.maxWidth = "100%";
    const script = document.createElement("script");
    script.src = chartStyle === "area" ? AREA_SRC : CANDLE_SRC;
    script.async = true;
    script.type = "text/javascript";
    script.innerHTML = JSON.stringify(
      chartStyle === "area"
        ? areaSettings(symbol, range, widgetLocale)
        : candleSettings(symbol, range, widgetLocale),
    );

    container.append(widget, script);
    const widthLock = lockWidgetBox(container);
    const observer = new MutationObserver(() => {
      if (container.querySelector("iframe")) setReady(true);
    });
    observer.observe(container, { childList: true, subtree: true });

    return () => {
      widthLock.disconnect();
      observer.disconnect();
      container.replaceChildren();
    };
  }, [chartStyle, range, symbol, widgetLocale]);

  return (
    <div
      className="relative h-full min-h-[220px] w-full max-w-full min-w-0 overflow-hidden"
      aria-label={label}
    >
      {ready ? null : <Skeleton className="absolute inset-0 h-full w-full rounded-none" />}
      <div
        ref={containerRef}
        className="tradingview-widget-container h-full w-full max-w-full min-w-0 overflow-hidden rounded-none"
      />
    </div>
  );
}
