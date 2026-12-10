"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { IssuerLogo } from "@/components/common/issuer-logo";
import { StockLogo } from "@/components/common/stock-logo";
import { Button } from "@/components/ui/button";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatDecimalPoint, formatNumber, formatRupiah } from "@/lib/formatters";
import type { HoldingItem, TradingProfile } from "@/types/trading-profile.types";
import { sellActionClass } from "../../../../sell-action";
import { holdingFigures, type HoldingFigures } from "../../../../../../model/holding-value";
import { ActivityCard, ActivityDetail, InlineStat } from "../activity-card";

export function HoldingCards({ profile }: { profile: TradingProfile }) {
  return (
    <ul className="grid gap-3">
      {profile.holdings.map((row) => (
        <li key={row.id}>
          <HoldingCard profile={profile} row={row} />
        </li>
      ))}
    </ul>
  );
}

function HoldingCard({ profile, row }: { profile: TradingProfile; row: HoldingItem }) {
  const t = useTranslations("buyStock");
  const locale = useActiveLocale();
  const issuer = profile.issuers.find((item) => item.token === row.token);
  const figures = holdingFigures({
    shares: row.shares,
    averagePriceIdr: row.averagePriceIdr,
    listedValueIdr: row.valueIdr,
    currentPriceIdr: profile.referencePriceIdr,
  });
  const gain = formatGain(figures, locale);
  const secondary = issuer ? `${issuer.name} · ${row.ticker}` : row.ticker;

  return (
    <ActivityCard
      label={t("trade.holdings.openDetails", { token: row.token })}
      dialogTitle={row.token}
      dialogDescription={<IssuerLine issuer={issuer?.name} text={secondary} />}
      leading={<StockLogo symbol={row.token} name={row.token} size={40} className="size-10" />}
      title={<span className="truncate font-semibold">{row.token}</span>}
      subtitle={<IssuerLine issuer={issuer?.name} text={secondary} />}
      trailing={
        <span className="grid text-end">
          <span className="font-mono text-sm tabular-nums">
            {figures.valueIdr === null ? "—" : formatRupiah(figures.valueIdr, locale)}
          </span>
          <span className={`font-mono text-xs tabular-nums ${gainClass(figures.gainIdr)}`}>
            {gain}
          </span>
        </span>
      }
      inline={
        <span className="hidden md:contents">
          <InlineStat
            label={t("trade.holdings.shares")}
            value={formatDecimalPoint(row.shares, locale)}
          />
          <InlineStat
            label={t("trade.holdings.average")}
            value={formatRupiah(row.averagePriceIdr, locale)}
          />
          <InlineStat
            label={t("trade.holdings.current")}
            value={
              profile.referencePriceIdr === null
                ? "—"
                : formatRupiah(profile.referencePriceIdr, locale)
            }
          />
        </span>
      }
    >
      <dl className="grid gap-3 text-sm">
        <ActivityDetail
          label={t("trade.holdings.shares")}
          value={formatDecimalPoint(row.shares, locale)}
        />
        <ActivityDetail
          label={t("trade.holdings.available")}
          value={formatDecimalPoint(row.shares, locale)}
        />
        <ActivityDetail label={t("trade.holdings.inEarn")} value="—" />
        <ActivityDetail
          label={t("trade.holdings.average")}
          value={formatRupiah(row.averagePriceIdr, locale)}
        />
        <ActivityDetail
          label={t("trade.holdings.current")}
          value={
            profile.referencePriceIdr === null
              ? "—"
              : formatRupiah(profile.referencePriceIdr, locale)
          }
        />
        <ActivityDetail
          label={t("trade.holdings.cost")}
          value={figures.costIdr === null ? "—" : formatRupiah(figures.costIdr, locale)}
        />
        <ActivityDetail
          label={t("trade.holdings.value")}
          value={figures.valueIdr === null ? "—" : formatRupiah(figures.valueIdr, locale)}
        />
        <ActivityDetail
          label={t("trade.holdings.pnl")}
          value={gain}
          tone={gainClass(figures.gainIdr)}
        />
        <ActivityDetail
          label={t("trade.holdings.issuer")}
          value={
            issuer ? (
              <span className="inline-flex items-center justify-end gap-1.5">
                <IssuerLogo issuer={issuer.name} size={16} />
                {issuer.name}
              </span>
            ) : (
              "—"
            )
          }
        />
      </dl>
      <Button
        variant="destructive"
        className={`mt-4 w-full ${sellActionClass}`}
        nativeButton={false}
        render={<Link href={`/stocks/${row.ticker.toLowerCase()}?side=sell`} />}
      >
        {t("trade.sell")}
      </Button>
    </ActivityCard>
  );
}

function IssuerLine({ issuer, text }: { issuer?: string; text: string }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground">
      {issuer ? <IssuerLogo issuer={issuer} size={16} /> : null}
      <span className="truncate">{text}</span>
    </span>
  );
}

function formatGain(figures: HoldingFigures, locale: "id" | "en") {
  if (figures.gainIdr === null) return "—";
  const sign = figures.gainIdr > 0 ? "+" : figures.gainIdr < 0 ? "-" : "";
  const money = `${sign}${formatRupiah(Math.abs(figures.gainIdr), locale)}`;
  if (figures.gainPct === null) return money;
  const pctSign = figures.gainPct > 0 ? "+" : figures.gainPct < 0 ? "-" : "";
  const pct = formatNumber(Math.abs(figures.gainPct), locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  return `${money} (${pctSign}${pct}%)`;
}

function gainClass(gainIdr: number | null) {
  if (gainIdr === null || gainIdr === 0) return "text-muted-foreground";
  return gainIdr > 0 ? "text-success" : "text-destructive";
}
