"use client";

import { useEffect, useState } from "react";
import type { QuoteSet } from "./buy-types";

export function useQuoteClock(set: QuoteSet | undefined) {
  const [now, setNow] = useState(0);

  useEffect(() => {
    if (!set) return;
    const timers = set.data.quotes.flatMap((quote) => {
      if (quote.status !== "quoted") return [];
      return [
        window.setTimeout(
          () => setNow(Date.now()),
          Math.max(0, Date.parse(quote.expiresAt) - Date.now() + 5),
        ),
      ];
    });
    const multichainExpiry = set.data.multichain?.benchmark?.expiresAt;
    if (multichainExpiry) {
      timers.push(
        window.setTimeout(
          () => setNow(Date.now()),
          Math.max(0, Date.parse(multichainExpiry) - Date.now() + 5),
        ),
      );
    }
    return () => {
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, [set]);

  return { now, markNow: setNow };
}
