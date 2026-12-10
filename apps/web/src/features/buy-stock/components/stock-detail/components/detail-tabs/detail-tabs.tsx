"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import { Info } from "lucide-react";
import { useTranslations } from "next-intl";
import { ExternalLink } from "@/components/common/external-link";
import { IssuerLogo } from "@/components/common/issuer-logo";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { HistoryPanel, HoldingsPanel } from "../activity-tables";
import { useActiveLocale } from "@/i18n/use-locale";
import { displayQuote } from "@/features/buy-stock/model/display-quote";
import { ExchangeLogo } from "@/components/common/exchange-logo";
import { useDisplayCurrency } from "@/features/settings/model/display-currency";
import { formatRupiah, formatUsd } from "@/lib/formatters";
import type { Fundamentals, TradingProfile } from "@/types/trading-profile.types";

export function DetailTabs({
  profile,
  pending = false,
}: {
  profile: TradingProfile;
  pending?: boolean;
}) {
  const t = useTranslations("buyStock");
  const historyCount = profile.history.length + (pending ? 1 : 0);

  return (
    <Tabs
      defaultValue="summary"
      className="min-w-0 rounded-xl border border-border-card bg-card p-5"
    >
      <TabsList
        aria-label={t("trade.detailTabs")}
        className="max-w-full overflow-x-auto overflow-y-hidden"
      >
        <TabsTrigger value="summary">{t("trade.tabs.summary")}</TabsTrigger>
        <TabsTrigger value="about">{t("trade.tabs.about")}</TabsTrigger>
        <TabsTrigger value="data">{t("trade.tabs.data")}</TabsTrigger>
        <TabsTrigger value="history">
          {t("trade.history.title")} {historyCount}
        </TabsTrigger>
        <TabsTrigger value="holdings">
          {t("trade.holdings.title")} {profile.holdings.length}
        </TabsTrigger>
      </TabsList>

      <TabsContent value="summary">
        <Summary profile={profile} />
      </TabsContent>
      <TabsContent value="about" className="pt-4">
        <About profile={profile} />
      </TabsContent>
      <TabsContent value="data" className="pt-4">
        {profile.fundamentals ? (
          <DataGrid values={profile.fundamentals} rupiahPerUsd={profile.rupiahPerUsd} />
        ) : (
          <Empty>
            <EmptyHeader>
              <EmptyTitle>{t("trade.dataEmptyTitle")}</EmptyTitle>
              <EmptyDescription>{t("trade.dataEmptyBody")}</EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
      </TabsContent>
      <TabsContent value="history" className="min-w-0 pt-4">
        <HistoryPanel profile={profile} pending={pending} />
      </TabsContent>
      <TabsContent value="holdings" className="min-w-0 pt-4">
        <HoldingsPanel profile={profile} />
      </TabsContent>
    </Tabs>
  );
}

function Summary({ profile }: { profile: TradingProfile }) {
  const t = useTranslations("buyStock");
  const locale = useActiveLocale();
  const currency = useDisplayCurrency();
  const money = (usd: number | null, idr: number | null) =>
    displayQuote(currency, locale, usd, idr, profile.rupiahPerUsd) ?? t("trade.priceUnavailable");
  const rows = [
    {
      label: t("trade.summary.reference"),
      value: money(profile.referencePriceUsd, profile.referencePriceIdr),
    },
    {
      label: t("trade.summary.previousClose"),
      value: money(profile.previousCloseUsd, null),
    },
    {
      label: t("trade.summary.marketStatus"),
      value: profile.marketOpen ? t("trade.summary.open") : t("trade.marketClosedSummary"),
    },
    { label: t("trade.summary.hours"), value: t("trade.marketHours") },
    { label: t("trade.summary.availability"), value: t("trade.summary.always") },
    {
      label: t("trade.summary.fx"),
      value:
        profile.rupiahPerUsd === null
          ? t("trade.priceUnavailable")
          : t("trade.summary.fxValue", { rate: formatRupiah(profile.rupiahPerUsd, locale) }),
    },
  ];
  return (
    <dl className="divide-y divide-border/60">
      {rows.map((row) => (
        <div key={row.label} className="flex items-baseline justify-between gap-4 py-3">
          <dt className="text-sm text-muted-foreground">{row.label}</dt>
          <dd className="text-right font-mono text-sm tabular-nums">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function AboutDetail({
  label,
  shortValue,
  fullValue,
}: {
  label: string;
  shortValue: string;
  fullValue: string;
}) {
  const t = useTranslations("buyStock");
  const [open, setOpen] = useState(false);

  function onOpenChange(next: boolean, details: { reason: string }) {
    switch (details.reason) {
      case "trigger-press":
        return;
      case "trigger-hover":
      case "trigger-focus":
      case "outside-press":
      case "escape-key":
      case "focus-out":
      case "disabled":
      case "imperative-action":
      case "none":
        setOpen(next);
        return;
      default:
        return;
    }
  }

  return (
    <TooltipProvider>
      <Tooltip open={open} onOpenChange={onOpenChange}>
        <TooltipTrigger
          closeOnClick={false}
          render={
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-auto gap-1 border-transparent px-0 py-0 font-medium text-foreground hover:bg-transparent focus:border-transparent focus:outline-none focus-visible:border-transparent focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none data-[pressed]:border-transparent"
              aria-label={t("trade.tokenAbout.more", { label })}
              onClick={() => setOpen((current) => !current)}
            />
          }
        >
          <span>{shortValue}</span>
          <Info className="size-3.5 text-muted-foreground" aria-hidden />
        </TooltipTrigger>
        <TooltipContent className="text-left whitespace-normal">{fullValue}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

function About({ profile }: { profile: TradingProfile }) {
  const t = useTranslations("buyStock");
  const exchange = profile.exchange ?? "—";
  const rows = [
    {
      label: t("trade.tokenAbout.underlying"),
      shortValue: t("trade.tokenAbout.underlyingShort", { ticker: profile.ticker }),
      fullValue: t("trade.tokenAbout.underlyingValue", {
        name: profile.displayName,
        exchange,
        ticker: profile.ticker,
      }),
    },
    {
      label: t("trade.tokenAbout.collateral"),
      shortValue: t("trade.tokenAbout.collateralShort"),
      fullValue: t("trade.tokenAbout.collateralValue"),
    },
    {
      label: t("trade.tokenAbout.dividend"),
      shortValue: t("trade.tokenAbout.dividendShort"),
      fullValue: t("trade.tokenAbout.dividendValue"),
    },
    {
      label: t("trade.tokenAbout.session"),
      shortValue: t("trade.tokenAbout.sessionShort"),
      fullValue: t("trade.tokenAbout.sessionValue"),
    },
    {
      label: t("trade.tokenAbout.availability"),
      shortValue: t("trade.tokenAbout.availabilityShort"),
      fullValue: t("trade.tokenAbout.availabilityValue"),
    },
  ];
  return (
    <div className="grid gap-4 sm:gap-6">
      <p className="text-[15px] leading-[22.5px]">
        {t("trade.aboutBody", { name: profile.displayName })}
      </p>
      <dl className="grid gap-3 text-[13px] leading-4">
        {rows.map((row) => (
          <div key={row.label} className="flex items-baseline justify-between gap-3">
            <dt className="text-muted-foreground">{row.label}</dt>
            <dd className="text-right font-medium">
              <AboutDetail
                label={row.label}
                shortValue={row.shortValue}
                fullValue={row.fullValue}
              />
            </dd>
          </div>
        ))}
      </dl>

      <ul className="grid text-sm sm:gap-4">
        {profile.issuers.map((issuer) => (
          <li key={issuer.token} className="flex items-center gap-2 py-2 sm:py-0">
            <IssuerLogo size={16} issuer={issuer.name} />
            <span className="font-medium">{issuer.token}</span>
            <span className="text-muted-foreground">{issuer.name}</span>
            {issuer.documentUrl ? (
              <ExternalLink href={issuer.documentUrl} className="ml-auto shrink-0">
                {t("trade.issuerDocument")}
              </ExternalLink>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

function sectorLabel(
  key: Fundamentals["sectorKey"],
  t: ReturnType<typeof useTranslations<"buyStock">>,
) {
  switch (key) {
    case "technology":
      return t("trade.sectors.technology");
    case "finance":
      return t("trade.sectors.finance");
    case "consumer":
      return t("trade.sectors.consumer");
    case "communication":
      return t("trade.sectors.communication");
    default: {
      const unreachable: never = key;
      return unreachable;
    }
  }
}

function industryLabel(
  key: Fundamentals["industryKey"],
  t: ReturnType<typeof useTranslations<"buyStock">>,
) {
  switch (key) {
    case "consumerElectronics":
      return t("trade.industries.consumerElectronics");
    case "software":
      return t("trade.industries.software");
    case "internet":
      return t("trade.industries.internet");
    case "automotive":
      return t("trade.industries.automotive");
    case "payments":
      return t("trade.industries.payments");
    default: {
      const unreachable: never = key;
      return unreachable;
    }
  }
}

function DataGrid({ values, rupiahPerUsd }: { values: Fundamentals; rupiahPerUsd: number | null }) {
  const t = useTranslations("buyStock");
  const locale = useActiveLocale();
  const currency = useDisplayCurrency();
  const money = (usd: number, options?: Intl.NumberFormatOptions) =>
    displayQuote(currency, locale, usd, null, rupiahPerUsd, options) ?? t("trade.priceUnavailable");
  const range = (lowUsd: number, highUsd: number) => {
    const low = displayQuote(currency, locale, lowUsd, null, rupiahPerUsd);
    const high = displayQuote(currency, locale, highUsd, null, rupiahPerUsd);
    return low && high ? `${low} – ${high}` : t("trade.priceUnavailable");
  };
  const rows: { label: string; value: ReactNode }[] = [
    {
      label: t("trade.fields.marketCap"),
      value: money(values.marketCapUsd, { notation: "compact", maximumFractionDigits: 2 }),
    },
    { label: t("trade.fields.open"), value: money(values.openUsd) },
    { label: t("trade.fields.previousClose"), value: money(values.previousCloseUsd) },
    {
      label: t("trade.fields.dayRange"),
      value: range(values.dayLowUsd, values.dayHighUsd),
    },
    {
      label: t("trade.fields.week52"),
      value: range(values.week52LowUsd, values.week52HighUsd),
    },
    { label: t("trade.fields.volume"), value: values.averageVolume },
    { label: t("trade.fields.pe"), value: values.pe },
    { label: t("trade.fields.eps"), value: formatUsd(values.epsUsd, locale) },
    { label: t("trade.fields.dividend"), value: values.dividend },
    { label: t("trade.fields.beta"), value: values.beta },
    { label: t("trade.fields.sharesOutstanding"), value: values.sharesOutstanding },
    { label: t("trade.fields.sector"), value: sectorLabel(values.sectorKey, t) },
    { label: t("trade.fields.industry"), value: industryLabel(values.industryKey, t) },
    {
      label: t("trade.fields.exchange"),
      value: <ExchangeMark code={values.exchangeCode} name={values.exchangeName} />,
    },
    { label: t("trade.fields.earnings"), value: values.nextEarnings },
    { label: t("trade.fields.ceo"), value: values.ceo },
    { label: t("trade.fields.headquarters"), value: values.headquarters },
    { label: t("trade.fields.employees"), value: values.employees },
  ];
  return (
    <dl className="grid gap-x-[18px] gap-y-3.5 sm:grid-cols-2 lg:grid-cols-3">
      {rows.map((row) => (
        <div key={row.label} className="bg-secondary px-4 py-3 sm:px-5 sm:py-4">
          <dt className="text-[11px] leading-[16.5px] font-semibold tracking-[0.88px] text-muted-foreground uppercase">
            {row.label}
          </dt>
          <dd className="font-mono text-sm leading-[21px] tabular-nums">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function ExchangeMark({ code, name }: { code: string; name: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 font-sans">
      <ExchangeLogo code={code} name={name} size={18} />
      {name}
    </span>
  );
}
