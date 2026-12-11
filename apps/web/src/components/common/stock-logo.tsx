"use client";

import { useState } from "react";
import Image from "next/image";
import { xstocksTokenLogo } from "@/features/buy-stock/model/stock-logo-url";
import { cn } from "@/lib/utils";
import prototypeLogos from "@/mocks/luthfi-stock-logos.json";

const logos: Record<string, { src: string; background?: string; full?: boolean }> = prototypeLogos;

export function StockLogo({
  symbol,
  name,
  src,
  size = 32,
  alt = "",
  className,
}: {
  symbol: string;
  name?: string;
  src?: string | null;
  size?: number;
  alt?: string;
  className?: string;
}) {
  const code = symbol.trim();
  const ticker = code.toUpperCase();
  const underlying = code.replace(/(?:on|x|B)$/, "").toUpperCase();
  const logo = logos[ticker] ?? logos[underlying];
  const [failed, setFailed] = useState<string>();
  const preferred = src ?? xstocksTokenLogo(code);
  const image = preferred && failed !== preferred ? preferred : logo?.src;
  const full = image !== logo?.src || logo?.full;
  return (
    <span
      className={cn(
        "grid size-8 shrink-0 place-items-center overflow-hidden rounded-full bg-secondary ring-1 ring-border/70 ring-inset",
        className,
      )}
      style={logo?.background ? { backgroundColor: logo.background } : undefined}
    >
      {image ? (
        <Image
          src={image}
          alt={alt || name || ""}
          width={size}
          height={size}
          onError={() => preferred && setFailed(preferred)}
          unoptimized
          className={cn("size-full", full ? "object-cover" : "object-contain p-[20%]")}
        />
      ) : (
        <span aria-hidden="true" className="text-xs text-foreground">
          {ticker.slice(0, 3)}
        </span>
      )}
    </span>
  );
}
