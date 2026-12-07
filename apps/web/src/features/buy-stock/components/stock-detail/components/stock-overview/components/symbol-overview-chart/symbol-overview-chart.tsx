"use client";

import { useEffect, useRef } from "react";
import { useActiveLocale } from "@/i18n/use-locale";

const WIDGET_SRC = "https://s3.tradingview.com/external-embedding/embed-widget-symbol-overview.js";

const CHART_HEIGHT = 480;

function themeColor(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

/**
 * TradingView Symbol Overview, chart only (no symbol header).
 * https://www.tradingview.com/widget-docs/widgets/charts/symbol-overview/
 */
export function SymbolOverviewChart({ symbol = "NASDAQ:AAPL" }: { symbol?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const locale = useActiveLocale();

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const widget = document.createElement("div");
    widget.className = "tradingview-widget-container__widget";
    widget.style.height = "100%";
    widget.style.width = "100%";
    const script = document.createElement("script");
    script.src = WIDGET_SRC;
    script.async = true;
    script.type = "text/javascript";
    script.innerHTML = JSON.stringify({
      symbols: [[symbol, `${symbol}|1D`]],
      chartOnly: true,
      width: "100%",
      height: CHART_HEIGHT,
      locale: locale === "id" ? "id" : "en",
      colorTheme: "dark",
      autosize: false,
      showVolume: false,
      showMA: false,
      hideDateRanges: false,
      hideMarketStatus: true,
      hideSymbolLogo: true,
      scalePosition: "right",
      scaleMode: "Normal",
      fontFamily: "inherit",
      fontSize: "10",
      noTimeScale: false,
      valuesTracking: "1",
      changeMode: "price-and-percent",
      chartType: "area",
      lineWidth: 2,
      lineType: 0,
      dateRanges: ["1d|1", "1m|30", "3m|60", "12m|1D", "60m|1W", "all|1M"],
      backgroundColor: themeColor("--background"),
      gridLineColor: themeColor("--border"),
      fontColor: themeColor("--muted-foreground"),
      widgetFontColor: themeColor("--foreground"),
      lineColor: themeColor("--primary"),
      topColor: themeColor("--primary"),
      bottomColor: themeColor("--background"),
      upColor: themeColor("--success"),
      downColor: themeColor("--destructive"),
    });

    container.append(widget, script);

    return () => {
      container.replaceChildren();
    };
  }, [locale, symbol]);

  return (
    <div
      ref={containerRef}
      className="tradingview-widget-container w-full overflow-hidden rounded-lg border border-border bg-background"
      style={{ height: CHART_HEIGHT }}
    />
  );
}
