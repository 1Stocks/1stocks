"use client";

import { useEffect, useRef } from "react";
import {
  AreaSeries,
  ColorType,
  LineStyle,
  createChart,
  type IChartApi,
  type ISeriesApi,
  type UTCTimestamp,
} from "lightweight-charts";
import type { AssetHistoryPoint, CurrencyCode } from "@/types/home.types";

function themeColor(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function withAlpha(color: string, alpha: number) {
  const hex = color.replace("#", "");
  const channels =
    hex.length === 3
      ? hex.split("").map((channel) => `${channel}${channel}`)
      : [hex.slice(0, 2), hex.slice(2, 4), hex.slice(4, 6)];
  const [red, green, blue] = channels.map((channel) => Number.parseInt(channel, 16));
  if ([red, green, blue].some((channel) => Number.isNaN(channel))) return color;
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

function formatCompactPrice(value: number, currency: CurrencyCode): string {
  if (currency === "USD") {
    return `$${value.toFixed(0)}`;
  }
  if (value >= 1_000_000) {
    return `Rp${(value / 1_000_000).toFixed(2).replace(".", ",")}jt`;
  }
  if (value >= 1_000) {
    return `Rp${(value / 1_000).toFixed(0)}rb`;
  }
  return `Rp${value.toFixed(0)}`;
}

export function AssetAreaChart({
  data,
  currency,
  isProfit = true,
  height = 240,
}: {
  data: AssetHistoryPoint[];
  currency: CurrencyCode;
  isProfit?: boolean;
  height?: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<"Area"> | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const lineColor = themeColor(isProfit ? "--primary" : "--destructive");
    const mutedColor = themeColor("--muted-foreground");
    const topColor = withAlpha(lineColor, isProfit ? 0.28 : 0.25);
    const bottomColor = withAlpha(lineColor, 0);
    const gridColor = withAlpha(mutedColor, 0.08);
    const crosshairColor = withAlpha(lineColor, 0.35);

    const chart = createChart(container, {
      height,
      layout: {
        background: { type: ColorType.Solid, color: "transparent" },
        textColor: mutedColor,
        fontFamily: "var(--font-sans), Inter, sans-serif",
        fontSize: 11,
        attributionLogo: false,
      },
      grid: {
        vertLines: { visible: false },
        horzLines: { color: gridColor, style: LineStyle.Dashed },
      },
      rightPriceScale: {
        borderVisible: false,
        scaleMargins: { top: 0.16, bottom: 0.12 },
      },
      timeScale: {
        borderVisible: false,
        visible: false,
      },
      crosshair: {
        vertLine: {
          color: crosshairColor,
          style: LineStyle.Dashed,
          labelVisible: false,
        },
        horzLine: {
          color: crosshairColor,
          style: LineStyle.Dashed,
        },
      },
      handleScroll: false,
      handleScale: false,
    });

    const series = chart.addSeries(AreaSeries, {
      lineColor,
      topColor,
      bottomColor,
      lineWidth: 2,
      pointMarkersVisible: true,
      pointMarkersRadius: 2,
      priceLineVisible: true,
      priceLineStyle: LineStyle.Dashed,
      priceLineColor: lineColor,
      lastValueVisible: true,
      priceFormat: {
        type: "custom",
        formatter: (price: number) => formatCompactPrice(price, currency),
      },
    });

    chartRef.current = chart;
    seriesRef.current = series;

    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width;
      if (width && width > 0) {
        chart.applyOptions({ width });
      }
    });
    observer.observe(container);

    return () => {
      observer.disconnect();
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
    };
  }, [currency, height, isProfit]);

  useEffect(() => {
    const series = seriesRef.current;
    const chart = chartRef.current;
    if (!series || !chart || data.length === 0) return;

    const mapped = data.map((point) => ({
      time: Math.floor(Date.parse(point.time) / 1000) as UTCTimestamp,
      value: currency === "USD" ? point.valueUsd : point.valueIdr,
    }));

    series.setData(mapped);
    chart.timeScale().fitContent();
  }, [currency, data]);

  return <div ref={containerRef} className="w-full" style={{ height }} />;
}
