"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatCountdown } from "./countdown";

export { formatCountdown } from "./countdown";

function expiresAtMs(value: number | string | Date) {
  if (typeof value === "number") return value;
  if (value instanceof Date) return value.getTime();
  return Date.parse(value);
}

export function CountdownBadge({
  expiresAt,
  className,
}: {
  expiresAt: number | string | Date;
  className?: string;
}) {
  const target = expiresAtMs(expiresAt);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <Badge suppressHydrationWarning className={cn("font-mono tabular-nums", className)}>
      {formatCountdown(target, now)}
    </Badge>
  );
}
