"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import type { AssetHistoryPoint, DateRangePreset } from "@/types/home.types";

const changed = "1stocks:wallet-asset-history";
const minute = 60_000;
const day = 24 * 60 * minute;
const duration = { "24h": day, "7d": 7 * day, "30d": 30 * day, "90d": 90 * day, "1y": 365 * day };

function read(key?: string) {
  try {
    return key ? (localStorage.getItem(key) ?? "") : "";
  } catch {
    return "";
  }
}

function parse(raw: string): AssetHistoryPoint[] {
  try {
    const values: unknown = JSON.parse(raw);
    if (!Array.isArray(values)) return [];
    return values.filter(
      (row) =>
        typeof row?.time === "string" &&
        Number.isFinite(Date.parse(row.time)) &&
        Number.isFinite(row.valueIdr) &&
        Number.isFinite(row.valueUsd),
    );
  } catch {
    return [];
  }
}

function subscribe(fn: () => void) {
  window.addEventListener(changed, fn);
  window.addEventListener("storage", fn);
  return () => {
    window.removeEventListener(changed, fn);
    window.removeEventListener("storage", fn);
  };
}

export function useWalletAssetHistory({
  owner,
  observedAt,
  total,
  fx,
  range,
  from,
  to,
}: {
  owner?: string;
  observedAt: number;
  total: number;
  fx: number;
  range: DateRangePreset;
  from: string;
  to: string;
}) {
  const key = owner && `1stocks:devnet:assets:v1:${owner}`;
  const raw = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => "",
  );

  useEffect(() => {
    if (!key || !observedAt || !Number.isFinite(total)) return;
    const records = parse(read(key));
    const last = records.at(-1);
    const interval = Math.floor(observedAt / minute) * minute;
    if (last && Date.parse(last.time) >= interval) return;
    try {
      const point = {
        time: new Date(interval).toISOString(),
        valueIdr: total,
        valueUsd: fx > 0 ? total / fx : 0,
      };
      localStorage.setItem(
        key,
        JSON.stringify(
          [...records, point]
            .filter((row) => Date.parse(row.time) > observedAt - 365 * day)
            .slice(-4096),
        ),
      );
      window.dispatchEvent(new Event(changed));
    } catch {
      // The current wallet snapshot can still be shown.
    }
  }, [key, observedAt, total, fx]);

  return useMemo(() => {
    const first = range === "custom" ? Date.parse(from) : observedAt - duration[range];
    const last = range === "custom" ? Date.parse(to) + day - 1 : observedAt;
    return parse(raw).filter(({ time }) => {
      const timestamp = Date.parse(time);
      return timestamp >= first && timestamp <= last;
    });
  }, [raw, range, from, to, observedAt]);
}
