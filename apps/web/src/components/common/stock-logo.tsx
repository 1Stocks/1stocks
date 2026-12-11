"use client";

import { useState } from "react";
import Image from "next/image";
import { xstocksTokenLogo } from "@/features/buy-stock/model/stock-logo-url";
import { cn } from "@/lib/utils";

export function StockLogo({
  symbol,
  name,
  src,
  size = 32,
  className,
}: {
  symbol: string;
  name?: string;
  src?: string | null;
  size?: number;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const url = failed ? null : (src ?? xstocksTokenLogo(symbol));
  const label = name?.trim() || symbol;
  if (!url) {
    return (
      <span
        aria-hidden
        className={cn(
          "inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary font-medium text-foreground",
          className,
        )}
      >
        {label.charAt(0).toUpperCase() || "?"}
      </span>
    );
  }
  return (
    <span
      className={cn("relative inline-flex size-8 shrink-0 overflow-hidden rounded-full", className)}
    >
      <Image
        src={url}
        alt={label}
        width={size}
        height={size}
        className="size-full object-cover"
        onError={() => setFailed(true)}
      />
    </span>
  );
}
