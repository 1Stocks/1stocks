"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getHomeDashboard } from "@/services/home.service";
import type { CurrencyCode, DateRangePreset } from "@/types/home.types";

export function useHome() {
  const [currency, setCurrency] = useState<CurrencyCode>("IDR");
  const [range, setRange] = useState<DateRangePreset>("30d");
  const [customFrom, setCustomFrom] = useState<string>("2026-11-16");
  const [customTo, setCustomTo] = useState<string>("2026-11-30");

  const query = useQuery({
    queryKey: [
      "home-dashboard",
      range,
      range === "custom" ? customFrom : null,
      range === "custom" ? customTo : null,
    ],
    queryFn: ({ signal }) =>
      getHomeDashboard({
        range,
        from: range === "custom" ? customFrom : undefined,
        to: range === "custom" ? customTo : undefined,
        signal,
      }),
  });

  function applyCustomRange(from: string, to: string) {
    setCustomFrom(from);
    setCustomTo(to);
    setRange("custom");
  }

  function selectPresetRange(preset: Exclude<DateRangePreset, "custom">) {
    setRange(preset);
  }

  return {
    ...query,
    currency,
    setCurrency,
    range,
    customFrom,
    customTo,
    selectPresetRange,
    applyCustomRange,
  };
}
