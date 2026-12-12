"use client";

import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import styles from "./sample-chart.module.css";

const periods = ["minute", "hour", "day"] as const;
const modes = ["area", "candle"] as const;
const width = 460;
const height = 166;
const sample = [
  119, 122, 126, 120, 111, 91, 80, 77, 83, 95, 92, 78, 66, 58, 69, 79, 85, 72, 55, 44, 43, 50, 41,
  24, 34, 28, 18, 35,
];

type Period = (typeof periods)[number];
type Mode = (typeof modes)[number];

export function SampleChart({
  symbol = "AAPL",
  variation = 0,
  initialMode = "area",
  showMode = true,
}: {
  symbol?: string;
  variation?: number;
  initialMode?: Mode;
  showMode?: boolean;
}) {
  const t = useTranslations("landing.goldify.chart");
  const gradient = useId();
  const [period, setPeriod] = useState<Period>("day");
  const [mode, setMode] = useState<Mode>(initialMode);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const offset = periods.indexOf(period) + variation;
  const points = sample.map((value, index) => ({
    x: (index * (width - 16)) / (sample.length - 1) + 8,
    y: value + Math.round(Math.sin(index * 0.72 + offset) * (4 + offset * 2)),
  }));
  const line = points.map(({ x, y }, index) => (index === 0 ? "M" : "L") + x + "," + y).join(" ");
  const active = hoverIndex === null ? points.at(-1)! : points[hoverIndex];

  return (
    <div className={styles.chart}>
      <div className={styles.legend}>
        <span>
          {symbol} / IDR · {t("sample")}
        </span>
        <div className={styles.options}>
          <ToggleGroup
            value={[period]}
            aria-label={t("period")}
            onValueChange={([value]) => {
              const selected = periods.find((item) => item === value);
              if (selected) setPeriod(selected);
            }}
          >
            {periods.map((value) => (
              <ToggleGroupItem key={value} value={value} size="sm" aria-label={t(value)}>
                {t(value)}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          {showMode ? (
            <ToggleGroup
              value={[mode]}
              aria-label={t("mode")}
              onValueChange={([value]) => {
                const selected = modes.find((item) => item === value);
                if (selected) setMode(selected);
              }}
            >
              {modes.map((value) => (
                <ToggleGroupItem key={value} value={value} size="sm">
                  {t(value)}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          ) : null}
        </div>
      </div>
      <svg
        viewBox={"0 0 " + width + " " + height}
        role="img"
        aria-label={t("description", { symbol, period: t(period) })}
        preserveAspectRatio="none"
        data-chart-mode={mode}
        onPointerMove={(event) => {
          if (event.pointerType === "touch") return;
          const box = event.currentTarget.getBoundingClientRect();
          const fraction = (event.clientX - box.left) / box.width;
          setHoverIndex(Math.round(Math.max(0, Math.min(1, fraction)) * (points.length - 1)));
        }}
        onPointerLeave={() => setHoverIndex(null)}
      >
        <defs>
          <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.32" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[33, 66, 99, 132].map((y) => (
          <line key={y} x1="0" x2={width} y1={y} y2={y} className={styles.gridLine} />
        ))}
        {mode === "area" ? (
          <>
            <path d={line + " V" + height + " H8 Z"} fill={"url(#" + gradient + ")"} />
            <path
              key={symbol + period}
              className={styles.line}
              d={line}
              fill="none"
              pathLength="1"
              stroke="currentColor"
              strokeWidth="2"
            />
            <circle cx={active.x} cy={active.y} r="3.5" fill="currentColor" />
          </>
        ) : (
          points.map(({ x, y }, index) => {
            const previous = points[Math.max(0, index - 1)].y;
            return (
              <g key={x} className={y > previous ? styles.candleDown : undefined}>
                <line
                  x1={x}
                  x2={x}
                  y1={Math.min(y, previous) - 4}
                  y2={Math.max(y, previous) + 4}
                  stroke="currentColor"
                />
                <rect
                  x={x - 3}
                  y={Math.min(y, previous)}
                  width="6"
                  height={Math.max(3, Math.abs(y - previous))}
                  rx="1"
                  fill="currentColor"
                />
              </g>
            );
          })
        )}
        {hoverIndex !== null ? (
          <line
            x1={active.x}
            x2={active.x}
            y1="0"
            y2={height}
            className={styles.crosshair}
            strokeDasharray="3 3"
          />
        ) : null}
      </svg>
      <div className={styles.volume} aria-hidden="true">
        {points.map(({ x, y }, index) => (
          <div key={x} style={{ height: 20 + ((y * (index + 1)) % 68) + "%" }} />
        ))}
      </div>
    </div>
  );
}
