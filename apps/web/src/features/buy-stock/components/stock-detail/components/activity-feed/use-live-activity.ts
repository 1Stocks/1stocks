"use client";

import { useEffect, useState } from "react";
import {
  parseLiveActivity,
  type LiveActivityEvent,
} from "@/features/buy-stock/model/live-activity-event";

const listCap = 6;
const clockMs = 30_000;
const animateAfterMs = 400;
const retryMs = 1_000;

export function useLiveActivity(symbol: string, enabled: boolean) {
  const [events, setEvents] = useState<LiveActivityEvent[]>([]);
  const [freshId, setFreshId] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!enabled) return;
    let source: EventSource | undefined;
    let retry: ReturnType<typeof setTimeout> | undefined;
    let closed = false;
    let animate = false;
    const arm = window.setTimeout(() => {
      animate = true;
    }, animateAfterMs);

    const connect = () => {
      if (closed) return;
      source = new EventSource(`/api/stocks/${encodeURIComponent(symbol)}/activity/stream`);
      source.onmessage = (message) => {
        const event = parseLiveActivity(message.data);
        if (!event) return;
        if (animate) setFreshId(event.id);
        setEvents((current) => {
          const next = [event, ...current.filter((item) => item.id !== event.id)];
          next.sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
          return next.slice(0, listCap);
        });
      };
      source.onerror = () => {
        source?.close();
        if (!closed) retry = setTimeout(connect, retryMs);
      };
    };

    connect();
    const clock = window.setInterval(() => setNow(Date.now()), clockMs);
    return () => {
      closed = true;
      window.clearTimeout(arm);
      if (retry !== undefined) clearTimeout(retry);
      source?.close();
      window.clearInterval(clock);
    };
  }, [symbol, enabled]);

  return { events, freshId, now };
}
