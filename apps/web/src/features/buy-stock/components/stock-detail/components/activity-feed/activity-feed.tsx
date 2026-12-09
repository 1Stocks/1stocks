"use client";

import { useTranslations } from "next-intl";
import type { TradingProfile } from "@/types/trading-profile.types";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatRupiah } from "@/lib/formatters";

export function ActivityFeed({ profile }: { profile: TradingProfile }) {
  const t = useTranslations("buyStock");
  const locale = useActiveLocale();
  if (profile.feed.length === 0) return null;

  return (
    <section
      className="grid min-w-0 gap-3 rounded-xl border border-border-card bg-card p-[19px]"
      aria-label={t("trade.liveFeed")}
    >
      <div className="flex items-center justify-between">
        <h2 className="font-display text-[15px] leading-[22.5px] font-semibold tracking-[-0.15px]">
          {t("trade.liveFeed")}
        </h2>
        <span className="inline-flex h-[23px] items-center gap-1.5 rounded-md bg-alert-success px-2 text-[11.5px] leading-[17px] font-semibold text-primary">
          <span className="size-1.5 rounded-full bg-primary" aria-hidden />
          {t("trade.live")}
        </span>
      </div>
      <ul className="grid gap-3">
        {profile.feed.map((item) => (
          <li key={item.id} className="flex items-start gap-2.5">
            <span className="grid size-[30px] shrink-0 place-items-center rounded-full bg-secondary font-mono text-xs font-bold text-muted-foreground">
              {item.nameMask.slice(0, 1).toUpperCase()}
            </span>
            <span className="grid min-w-0">
              <span className="text-[13.5px] leading-5">
                <span className="font-mono font-bold">{item.nameMask}</span>{" "}
                {item.side === "sell"
                  ? item.amountIdr
                    ? t("trade.soldAmount", {
                        name: "",
                        amount: formatRupiah(item.amountIdr, locale),
                      }).replace(/^\s*/, "")
                    : t("trade.soldShares", { name: "", amount: item.shares ?? "" }).trim()
                  : item.amountIdr
                    ? t("trade.boughtAmount", {
                        name: "",
                        amount: formatRupiah(item.amountIdr, locale),
                      }).trim()
                    : t("trade.boughtShares", { name: "", amount: item.shares ?? "" }).trim()}
              </span>
              <span className="text-xs leading-[18px] text-muted-foreground">
                {item.minutesAgo === 0
                  ? t("trade.justNow")
                  : t("trade.minutesAgo", { count: item.minutesAgo })}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
