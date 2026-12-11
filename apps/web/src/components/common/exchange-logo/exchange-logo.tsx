"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

const marks = {
  NASDAQ: { src: "/exchanges/nasdaq.png", name: "Nasdaq", width: 180, height: 180, plate: false },
  NYSE: { src: "/exchanges/nyse.svg", name: "NYSE", width: 378, height: 149, plate: true },
} as const;

function markFor(code: string) {
  const key = code.trim().toUpperCase();
  if (key === "NASDAQ" || key === "NASD") return marks.NASDAQ;
  if (key === "NYSE") return marks.NYSE;
  return null;
}

export function ExchangeLogo({
  code,
  name,
  size = 20,
  className,
}: {
  code: string;
  name?: string;
  size?: number;
  className?: string;
}) {
  const mark = markFor(code);
  const [failed, setFailed] = useState(false);
  const label = name?.trim() || mark?.name || code;
  if (!mark || failed) {
    const letter = label.charAt(0).toUpperCase() || "?";
    return (
      <span
        aria-hidden
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-md bg-secondary font-medium text-muted-foreground",
          className,
        )}
        style={{ width: size, height: size, fontSize: Math.max(11, Math.round(size * 0.5)) }}
      >
        {letter}
      </span>
    );
  }
  const height = size;
  const width = Math.max(size, Math.round((size * mark.width) / mark.height));
  const image = (
    <Image
      src={mark.src}
      alt={label}
      width={width}
      height={height}
      className={cn("shrink-0 object-contain", !mark.plate && "rounded-md", className)}
      style={{ width, height }}
      onError={() => setFailed(true)}
    />
  );
  if (!mark.plate) return image;
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-md bg-white px-1"
      style={{ height: size + 4 }}
    >
      {image}
    </span>
  );
}
