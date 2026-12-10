"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { ResponsiveDialog } from "@/components/common/responsive-dialog";
import { Button } from "@/components/ui/button";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatDecimalPoint, formatNumber, formatRupiah } from "@/lib/formatters";
import type { HoldingItem, TradingProfile } from "@/types/trading-profile.types";
import { holdingFigures, type HoldingFigures } from "../../../../../../model/holding-value";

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
    <ResponsiveDialog
      title={row.token}
      description={secondary}
      trigger={
        <Button
          type="button"
          variant="ghost"
          className="h-auto w-full items-stretch justify-start rounded-xl border border-border-card bg-card p-3 text-left whitespace-normal hover:bg-secondary"
          aria-label={t("trade.holdings.openDetails", { token: row.token })}
        >
          <span className="flex w-full items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary font-mono text-sm font-semibold">
              {row.token.slice(0, 1)}
            </span>
            <span className="grid min-w-0 flex-1 gap-0.5">
              <span className="truncate font-semibold">{row.token}</span>
              <span className="truncate text-xs text-muted-foreground">{secondary}</span>
            </span>
            <span className="grid shrink-0 text-right">
              <span className="font-mono text-sm tabular-nums">
                {figures.valueIdr === null ? "—" : formatRupiah(figures.valueIdr, locale)}
              </span>
              <span className={`font-mono text-xs tabular-nums ${gainClass(figures.gainIdr)}`}>
                {gain}
              </span>
            </span>
          </span>
          <span className="mt-3 hidden w-full grid-cols-3 gap-3 sm:grid">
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
        </Button>
      }
    >
      <dl className="grid gap-3 text-sm">
        <Detail label={t("trade.holdings.shares")} value={formatDecimalPoint(row.shares, locale)} />
        <Detail
          label={t("trade.holdings.available")}
          value={formatDecimalPoint(row.shares, locale)}
        />
        <Detail label={t("trade.holdings.inEarn")} value="—" />
        <Detail
          label={t("trade.holdings.average")}
          value={formatRupiah(row.averagePriceIdr, locale)}
        />
        <Detail
          label={t("trade.holdings.current")}
          value={
            profile.referencePriceIdr === null
              ? "—"
              : formatRupiah(profile.referencePriceIdr, locale)
          }
        />
        <Detail
          label={t("trade.holdings.cost")}
          value={figures.costIdr === null ? "—" : formatRupiah(figures.costIdr, locale)}
        />
        <Detail
          label={t("trade.holdings.value")}
          value={figures.valueIdr === null ? "—" : formatRupiah(figures.valueIdr, locale)}
        />
        <Detail label={t("trade.holdings.pnl")} value={gain} tone={gainClass(figures.gainIdr)} />
        <Detail label={t("trade.holdings.issuer")} value={issuer?.name ?? "—"} />
      </dl>
      <Button
        variant="secondary"
        className="mt-4 w-full"
        nativeButton={false}
        render={<Link href={`/stocks/${row.ticker.toLowerCase()}?side=sell`} />}
      >
        {t("trade.sell")}
      </Button>
    </ResponsiveDialog>
  );
}

function InlineStat({ label, value }: { label: string; value: string }) {
  return (
    <span className="grid gap-0.5 text-left">
      <span className="text-[11px] font-semibold tracking-[0.69px] text-muted-foreground uppercase">
        {label}
      </span>
      <span className="font-mono text-[13.5px] leading-5 tabular-nums">{value}</span>
    </span>
  );
}

function Detail({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={`text-right font-mono tabular-nums ${tone ?? ""}`}>{value}</dd>
    </div>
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
