"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatRupiah, formatUsd } from "@/lib/formatters";
import type { MarketPrice } from "@/types/markets.types";

export function MarketPriceValue({
  price,
  currency = "IDR",
}: {
  price: MarketPrice | null;
  currency?: "IDR" | "USD";
}) {
  const locale = useActiveLocale();
  const t = useTranslations("markets");
  const element = useRef<HTMLSpanElement>(null);
  const rupiah = currency === "IDR" ? price?.idr : null;
  const value = rupiah ?? price?.usd ?? null;
  const displayedCurrency = rupiah == null ? "USD" : "IDR";
  const previous = useRef({ value, currency: displayedCurrency });

  useEffect(() => {
    const before = previous.current;
    previous.current = { value, currency: displayedCurrency };
    if (
      value === null ||
      before.value === null ||
      before.value === value ||
      before.currency !== displayedCurrency ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;

    const token = value > before.value ? "var(--success)" : "var(--destructive)";
    const animation = element.current?.animate(
      [
        { backgroundColor: `color-mix(in srgb, ${token} 22%, transparent)` },
        { backgroundColor: "transparent" },
      ],
      { duration: 1_000, easing: "ease" },
    );
    return () => animation?.cancel();
  }, [value, displayedCurrency]);

  return (
    <span
      ref={element}
      className="rounded-sm"
      title={price?.source === "demo" ? t("prototypePrice") : undefined}
    >
      {rupiah != null ? formatRupiah(rupiah, locale) : price ? formatUsd(price.usd, locale) : "—"}
    </span>
  );
}
