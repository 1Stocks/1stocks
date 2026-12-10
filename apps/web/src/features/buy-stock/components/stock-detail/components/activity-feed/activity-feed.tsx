"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { displayQuote } from "@/features/buy-stock/model/display-quote";
import type { LiveActivityEvent } from "@/features/buy-stock/model/live-activity-event";
import { clientLiveActivityEnabled } from "@/features/buy-stock/model/live-activity-flag";
import { useDisplayCurrency } from "@/features/settings/model/display-currency";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatDecimalPoint, formatRupiah } from "@/lib/formatters";
import type { LiveFeedItem, TradingProfile } from "@/types/trading-profile.types";
import { useLiveActivity } from "./use-live-activity";

type FeedRow = {
  id: string;
  nameMask: string;
  side: LiveFeedItem["side"];
  amountIdr: number | null;
  shares: string | null;
  minutesAgo: number;
  fresh: boolean;
};

export function ActivityFeed({ profile }: { profile: TradingProfile }) {
  const t = useTranslations("buyStock");
  const locale = useActiveLocale();
  const currency = useDisplayCurrency();
  const enabled = clientLiveActivityEnabled(profile.liveActivity);
  const live = useLiveActivity(profile.ticker, enabled);
  const rows =
    enabled && live.events.length > 0
      ? liveRows(live.events, live.freshId, live.now)
      : staticRows(profile.feed);
  if (rows.length === 0) return null;

  return (
    <section
      className="grid min-w-0 gap-4 rounded-xl border border-border-card bg-card p-[19px]"
      aria-label={t("trade.liveFeed")}
    >
      <div className="flex items-center justify-between">
        <h2 className="font-display text-[15px] leading-[22.5px] font-semibold tracking-[-0.15px]">
          {t("trade.liveFeed")}
        </h2>
        <span className="inline-flex h-[23px] items-center gap-1.5 rounded-md bg-alert-success px-2 text-[11.5px] leading-[17px] font-semibold text-primary">
          <span className="relative flex size-1.5" aria-hidden>
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-75 motion-reduce:animate-none" />
            <span className="relative inline-flex size-1.5 rounded-full bg-primary" />
          </span>
          {t("trade.live")}
        </span>
      </div>
      <ul className="grid gap-4">
        {rows.map((item) => {
          const priced =
            item.amountIdr === null
              ? null
              : (displayQuote(currency, locale, null, item.amountIdr, profile.rupiahPerUsd) ??
                formatRupiah(item.amountIdr, locale));
          const shares = item.shares === null ? "" : formatDecimalPoint(item.shares, locale);
          return (
            <li
              key={item.id}
              data-event-id={item.id}
              className={`flex items-start gap-3.5 ${item.fresh ? "animate-live-activity-in motion-reduce:animate-none" : ""}`}
            >
              <span className="grid size-[30px] shrink-0 place-items-center rounded-full bg-secondary font-mono text-xs font-bold text-muted-foreground">
                {item.nameMask.slice(0, 1).toUpperCase()}
              </span>
              <span className="grid min-w-0 gap-1">
                <span className="text-[13.5px] leading-5">
                  <FeedLine
                    t={t}
                    side={item.side}
                    priced={priced !== null}
                    name={item.nameMask}
                    amount={priced ?? shares}
                  />
                </span>
                <span className="text-xs leading-[18px] text-muted-foreground">
                  {item.minutesAgo <= 0
                    ? t("trade.justNow")
                    : t("trade.minutesAgo", { count: item.minutesAgo })}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function staticRows(feed: LiveFeedItem[]): FeedRow[] {
  return feed.map((item) => ({
    id: item.id,
    nameMask: item.nameMask,
    side: item.side,
    amountIdr: item.amountIdr,
    shares: item.shares,
    minutesAgo: item.minutesAgo,
    fresh: false,
  }));
}

function FeedLine({
  t,
  side,
  priced,
  name,
  amount,
}: {
  t: ReturnType<typeof useTranslations<"buyStock">>;
  side: LiveFeedItem["side"];
  priced: boolean;
  name: string;
  amount: string;
}) {
  const values = {
    name,
    amount,
    nameText: (chunks: ReactNode) => <span className="font-mono font-bold">{chunks}</span>,
    amountText: (chunks: ReactNode) => <span className="font-mono tabular-nums">{chunks}</span>,
  };
  switch (side) {
    case "buy":
      return priced ? t.rich("trade.boughtAmount", values) : t.rich("trade.boughtShares", values);
    case "sell":
      return priced ? t.rich("trade.soldAmount", values) : t.rich("trade.soldShares", values);
    default: {
      const unreachable: never = side;
      return unreachable;
    }
  }
}

function liveRows(events: LiveActivityEvent[], freshId: string | null, now: number): FeedRow[] {
  return events.map((event) => ({
    id: event.id,
    nameMask: event.nameMask,
    side: event.side,
    amountIdr: event.amountIdr,
    shares: event.shares,
    minutesAgo: Math.floor((Math.max(0, now - Date.parse(event.at)) + 500) / 60_000),
    fresh: event.id === freshId,
  }));
}
