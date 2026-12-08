"use client";

import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import type { TradingProfile } from "@/types/trading-profile.types";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatRupiah } from "@/lib/formatters";

export function ActivityFeed({ profile }: { profile: TradingProfile }) {
  const t = useTranslations("buyStock");
  const locale = useActiveLocale();
  if (profile.feed.length === 0) return null;

  return (
    <section
      className="grid gap-3 rounded-xl border border-border bg-card p-4"
      aria-label={t("trade.liveFeed")}
    >
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">{t("trade.liveFeed")}</h2>
        <Badge variant="positive">{t("trade.live")}</Badge>
      </div>
      <ul className="grid gap-2">
        {profile.feed.map((item) => (
          <li key={item.id} className="flex items-start justify-between gap-3 text-sm">
            <span>
              {item.side === "sell"
                ? item.amountIdr
                  ? t("trade.soldAmount", {
                      name: item.nameMask,
                      amount: formatRupiah(item.amountIdr, locale),
                    })
                  : t("trade.soldShares", { name: item.nameMask, amount: item.shares ?? "" })
                : item.amountIdr
                  ? t("trade.boughtAmount", {
                      name: item.nameMask,
                      amount: formatRupiah(item.amountIdr, locale),
                    })
                  : t("trade.boughtShares", { name: item.nameMask, amount: item.shares ?? "" })}
            </span>
            <span className="shrink-0 text-xs text-muted-foreground">
              {item.minutesAgo === 0
                ? t("trade.justNow")
                : t("trade.minutesAgo", { count: item.minutesAgo })}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
