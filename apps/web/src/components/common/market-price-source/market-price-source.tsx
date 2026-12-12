"use client";

import { useActiveLocale } from "@/i18n/use-locale";
import { useTranslations } from "next-intl";
import { formatDateTime } from "@/lib/formatters";
import type { MarketPrice } from "@/types/markets.types";

export function MarketPriceSource({ price }: { price: MarketPrice }) {
  const locale = useActiveLocale();
  const t = useTranslations("markets");

  if (price.source === "demo") return null;

  const time = new Date(price.timestamp);
  return (
    <time
      dateTime={time.toISOString()}
      title={formatDateTime(time, locale, {
        dateStyle: "short",
        timeStyle: "short",
        timeZone: "America/New_York",
      })}
    >
      <span>Twelve Data</span>
      {" · "}
      {t("closeDate", {
        date: formatDateTime(time, locale, {
          month: "short",
          day: "numeric",
          timeZone: "America/New_York",
        }),
      })}
    </time>
  );
}
