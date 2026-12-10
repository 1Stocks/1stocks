"use client";

import { useTranslations } from "next-intl";
import { ExternalLink } from "@/components/common/external-link";
import { IssuerLogo } from "@/components/common/issuer-logo";
import { useActiveLocale } from "@/i18n/use-locale";
import { displayQuote } from "@/features/buy-stock/model/display-quote";
import { useDisplayCurrency } from "@/features/settings/model/display-currency";
import { formatDateTime, formatDecimalPoint, formatRupiah } from "@/lib/formatters";
import type { TradeHistoryItem, TradeSide, TradingProfile } from "@/types/trading-profile.types";
import { ActivityCard, ActivityDetail, InlineStat } from "../activity-card";

type HistoryCard = {
  id: string;
  token: string;
  issuer: string | null;
  side: TradeSide;
  at: string | null;
  shares: string | null;
  priceIdr: number | null;
  totalIdr: number | null;
  feeIdr: number | null;
  status: TradeHistoryItem["status"];
  txUrl: string | null;
};

export function HistoryCards({
  profile,
  pending = false,
}: {
  profile: TradingProfile;
  pending?: boolean;
}) {
  const named = tokenName(profile);
  const cards: HistoryCard[] = [
    ...(pending
      ? [
          {
            id: "pending-request",
            token: named.token,
            issuer: named.issuer,
            side: "buy" as const,
            at: null,
            shares: null,
            priceIdr: null,
            totalIdr: null,
            feeIdr: null,
            status: "pending" as const,
            txUrl: null,
          },
        ]
      : []),
    ...profile.history.map((row) => {
      const token = row.token ?? named.token;
      const issuer = profile.issuers.find((item) => item.token === token);
      return {
        id: row.id,
        token,
        issuer: issuer?.name ?? named.issuer,
        side: row.side,
        at: row.at,
        shares: row.shares,
        priceIdr: row.priceIdr,
        totalIdr: row.totalIdr,
        feeIdr: row.feeIdr ?? null,
        status: row.status,
        txUrl: row.txUrl ?? null,
      };
    }),
  ];

  return (
    <ul className="grid gap-3">
      {cards.map((row) => (
        <li key={row.id}>
          <HistoryCardView row={row} rupiahPerUsd={profile.rupiahPerUsd} />
        </li>
      ))}
    </ul>
  );
}

function HistoryCardView({ row, rupiahPerUsd }: { row: HistoryCard; rupiahPerUsd: number | null }) {
  const t = useTranslations("buyStock");
  const locale = useActiveLocale();
  const currency = useDisplayCurrency();
  const money = (idr: number | null) =>
    idr === null
      ? "—"
      : (displayQuote(currency, locale, null, idr, rupiahPerUsd) ?? formatRupiah(idr, locale));
  const when = row.at
    ? formatDateTime(row.at, locale, {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";
  const total = money(row.totalIdr);
  const quantity = row.shares === null ? "—" : formatDecimalPoint(row.shares, locale);
  const price = money(row.priceIdr);

  return (
    <ActivityCard
      label={t("trade.history.openDetails", { token: row.token })}
      dialogTitle={row.token}
      dialogDescription={when}
      title={
        <span className="flex min-w-0 items-center gap-1.5 text-sm">
          {row.issuer ? <IssuerLogo issuer={row.issuer} size={16} /> : null}
          {row.issuer ? <span className="truncate font-semibold">{row.issuer}</span> : null}
          <span className="truncate font-medium text-muted-foreground">{row.token}</span>
          <SideBadge side={row.side} />
        </span>
      }
      subtitle={<span className="truncate text-xs text-muted-foreground">{when}</span>}
      trailing={
        <span className="grid justify-items-end gap-1 text-end">
          <span className="font-mono text-sm tabular-nums">{total}</span>
          {row.status === "filled" ? null : <StatusChip status={row.status} />}
        </span>
      }
      inline={
        <span className="hidden md:contents">
          <InlineStat label={t("trade.history.quantity")} value={quantity} />
          <InlineStat label={t("trade.history.price")} value={price} />
        </span>
      }
    >
      <dl className="grid gap-3 text-sm">
        <ActivityDetail
          label={t("trade.history.side")}
          value={row.side === "sell" ? t("trade.sell") : t("trade.buy")}
        />
        <ActivityDetail label={t("trade.holdings.token")} value={row.token} />
        <ActivityDetail
          label={t("trade.holdings.issuer")}
          value={
            row.issuer ? (
              <span className="inline-flex items-center justify-end gap-1.5">
                <IssuerLogo issuer={row.issuer} size={16} />
                {row.issuer}
              </span>
            ) : (
              "—"
            )
          }
        />
        <ActivityDetail label={t("trade.history.quantity")} value={quantity} />
        <ActivityDetail label={t("trade.history.price")} value={price} />
        <ActivityDetail label={t("trade.history.total")} value={total} />
        {row.feeIdr === null ? null : (
          <ActivityDetail label={t("trade.history.fee")} value={money(row.feeIdr)} />
        )}
        <ActivityDetail label={t("trade.history.status")} value={statusLabel(row.status, t)} />
        <ActivityDetail label={t("trade.history.time")} value={when} />
        {row.txUrl ? (
          <ActivityDetail
            label={t("trade.history.transaction")}
            value={
              <ExternalLink href={row.txUrl} className="h-auto px-0">
                {t("trade.history.transaction")}
              </ExternalLink>
            }
          />
        ) : null}
      </dl>
    </ActivityCard>
  );
}

function SideBadge({ side }: { side: TradeSide }) {
  const t = useTranslations("buyStock");
  const sell = side === "sell";
  return (
    <span
      className={
        sell
          ? "inline-flex shrink-0 items-center rounded-md bg-destructive px-1.5 py-0.5 text-[11px] leading-4 font-semibold text-destructive-foreground"
          : "inline-flex shrink-0 items-center rounded-md bg-primary px-1.5 py-0.5 text-[11px] leading-4 font-semibold text-primary-foreground"
      }
    >
      {sell ? t("trade.sell") : t("trade.buy")}
    </span>
  );
}

function StatusChip({ status }: { status: "pending" | "failed" }) {
  const t = useTranslations("buyStock");
  return (
    <span
      className={
        status === "failed"
          ? "inline-flex h-[23px] items-center rounded-md bg-alert-destructive px-2 text-[11.5px] font-semibold text-destructive"
          : "inline-flex h-[23px] items-center rounded-md bg-secondary px-2 text-[11.5px] font-semibold text-info"
      }
    >
      {statusLabel(status, t)}
    </span>
  );
}

function statusLabel(
  status: TradeHistoryItem["status"],
  t: ReturnType<typeof useTranslations<"buyStock">>,
) {
  switch (status) {
    case "filled":
      return t("trade.history.filled");
    case "pending":
      return t("trade.history.pending");
    case "failed":
      return t("trade.history.failed");
    default: {
      const unreachable: never = status;
      return unreachable;
    }
  }
}

function tokenName(profile: TradingProfile) {
  const issuer = profile.issuers.length === 1 ? profile.issuers[0] : undefined;
  return {
    token: issuer?.token ?? profile.ticker,
    issuer: issuer?.name ?? null,
  };
}
