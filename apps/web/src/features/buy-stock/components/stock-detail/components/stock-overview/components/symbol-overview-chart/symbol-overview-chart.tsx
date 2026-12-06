"use client";

import { useEffect, useRef } from "react";
import { useActiveLocale } from "@/i18n/use-locale";

const WIDGET_SRC = "https://s3.tradingview.com/external-embedding/embed-widget-symbol-overview.js";

/** OneStock Figcraft: stage, hairline, moss lime, market up/down. */
const STAGE = "#0b100a";
const GRID = "rgba(35, 48, 32, 0.85)";
const LIME = "#b3dc62";
const UP = "#2bd08f";
const DOWN = "#f2554f";
const MUTED = "#8fa18c";
const CHART_HEIGHT = 480;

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
      backgroundColor: STAGE,
      gridLineColor: GRID,
      fontColor: MUTED,
      widgetFontColor: "#eaefed",
      lineColor: LIME,
      topColor: "rgba(179, 220, 98, 0.28)",
      bottomColor: "rgba(11, 16, 10, 0)",
      upColor: UP,
      downColor: DOWN,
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
