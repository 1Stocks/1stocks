"use client";

import { useState } from "react";
import { CircleAlert, Info } from "lucide-react";
import { tokenRegistry, type IssuerToken } from "@1stocks/shared";
import { useTranslations } from "next-intl";
import { CountdownBadge } from "@/components/common/countdown-badge";
import { IssuerLogo } from "@/components/common/issuer-logo";
import { StockLogo } from "@/components/common/stock-logo";
import { Button } from "@/components/ui/button";
import { Item, ItemContent, ItemGroup, ItemTitle } from "@/components/ui/item";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import type { Locale } from "@/i18n/config";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatNumber } from "@/lib/formatters";
import { formatAtomic, isCurrentQuote, type QuotedToken } from "../../../../model/quote-display";
import { explainExclusion, findQuote } from "../../../../model/offer-logic";
import { offerText } from "../../../../model/offer-text";
import {
  formatMinimum,
  formatQuantity,
  formatQuoteTime,
  quoteRate,
  quoteReceiveGap,
} from "../../../../model/quote-format";
import type { OfferMessage, QuoteSet } from "../../../../model/buy-types";

type ComparisonRow = {
  token: IssuerToken;
  issuer: string;
  quote?: QuotedToken;
  current: boolean;
  selected: boolean;
  buffer?: string;
  exclusion?: OfferMessage;
  price?: string | null;
};

function comparisonRows(set: QuoteSet, selected: QuotedToken | null, now: number, locale: Locale) {
  return set.data.selection.candidates.map((candidate): ComparisonRow => {
    const issuer = tokenRegistry[candidate.token].issuer;
    if (candidate.status === "excluded") {
      return {
        token: candidate.token,
        issuer,
        current: false,
        selected: false,
        exclusion: explainExclusion(candidate.reason),
      };
    }
    const quote = findQuote(set, candidate.quoteId, candidate.token);
    if (!quote) {
      return { token: candidate.token, issuer, current: false, selected: false };
    }
    return {
      token: candidate.token,
      issuer,
      quote,
      current: isCurrentQuote(quote, now),
      selected: selected?.token === quote.token,
      buffer: formatAtomic(String(candidate.receiveBufferBps), 2, locale),
      price: quoteRate(quote, set.amount, set.side, locale),
    };
  });
}

function InfoTip({
  label,
  text,
  icon = "info",
}: {
  label: string;
  text: string;
  icon?: "info" | "alert";
}) {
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
              size="icon-xs"
              className="size-5 text-muted-foreground"
              aria-label={label}
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                setOpen((current) => !current);
              }}
            />
          }
        >
          {icon === "alert" ? (
            <CircleAlert className="size-3.5" aria-hidden />
          ) : (
            <Info className="size-3.5" aria-hidden />
          )}
        </TooltipTrigger>
        <TooltipContent className="max-w-64 text-left whitespace-normal">{text}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

function Availability({ row }: { row: ComparisonRow }) {
  const t = useTranslations("buyStock");
  const locale = useActiveLocale();
  if (!row.quote) return null;
  if (!row.current) return <span className="text-destructive">{t("estimateExpired")}</span>;
  return (
    <span className="grid gap-1">
      <span className="flex flex-wrap items-center gap-2 text-primary">
        <CountdownBadge expiresAt={row.quote.expiresAt} />
        {t("validUntil", { time: formatQuoteTime(row.quote.expiresAt, locale) })}
      </span>
      {row.buffer ? (
        <span className="text-xs text-muted-foreground">
          {t("receiveBuffer", { percent: row.buffer })}
        </span>
      ) : null}
    </span>
  );
}

function IssuerCard({ row, isRequesting }: { row: ComparisonRow; isRequesting: boolean }) {
  const t = useTranslations("buyStock");
  const errors = useTranslations("errors");
  const locale = useActiveLocale();

  if (!row.quote) {
    const reason = row.exclusion ? offerText(row.exclusion, t, errors) : t("estimateUnavailable");
    return (
      <Item
        variant="outline"
        aria-disabled="true"
        className="cursor-not-allowed items-center bg-muted/40 opacity-65 md:gap-4 md:p-4"
      >
        <ItemContent className="min-w-0 flex-1 flex-row items-center justify-between gap-3 md:gap-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex shrink-0 items-center gap-1.5 opacity-70 grayscale">
              <StockLogo symbol={row.token} name={row.token} size={24} className="size-6" />
              <IssuerLogo issuer={row.issuer} />
            </span>
            <div className="min-w-0">
              <ItemTitle className="whitespace-normal text-muted-foreground">
                <span>{row.token}</span>
                <span className="md:hidden">
                  <InfoTip label={t("issuer")} text={row.issuer} />
                </span>
              </ItemTitle>
              <span className="hidden truncate text-xs font-normal text-muted-foreground md:block">
                {row.issuer}
              </span>
            </div>
          </div>

          <span className="shrink-0 md:hidden">
            <InfoTip label={t("columnAvailability")} text={reason} icon="alert" />
          </span>
          <span className="hidden text-right text-sm text-destructive md:block">{reason}</span>
        </ItemContent>
      </Item>
    );
  }

  const quote = row.quote;
  const costs = [...quote.feeCosts, ...quote.gasCosts];
  const slippage = quote.estimatedSlippageBps;
  const measured = typeof slippage === "number" && Number.isFinite(slippage);
  const gap = measured ? slippage / 10_000 : quoteReceiveGap(quote);
  const impact =
    gap !== null
      ? formatNumber(gap, locale, { style: "percent", maximumFractionDigits: 4 })
      : t("issuerComparison.unavailable");

  return (
    <Item
      variant="outline"
      render={<label />}
      className="cursor-pointer items-start transition-colors hover:bg-muted/40 has-data-checked:border-primary has-data-checked:bg-primary/5 has-data-disabled:cursor-not-allowed has-data-disabled:opacity-60 has-data-disabled:hover:bg-transparent md:items-center md:gap-4 md:p-4"
    >
      <RadioGroupItem
        value={row.quote.quoteId}
        disabled={!row.current || isRequesting}
        aria-label={t("selectToken", { token: row.quote.token })}
        className="mt-1 md:mt-0"
      />
      <ItemContent className="min-w-0 flex-1 gap-2 md:grid md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1.1fr)] md:items-center md:gap-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex shrink-0 items-center gap-1.5">
            <StockLogo symbol={row.token} name={row.token} size={24} className="size-6" />
            <IssuerLogo issuer={row.issuer} />
          </span>
          <div className="min-w-0">
            <ItemTitle className="whitespace-normal">
              <span>{row.token}</span>
              <span className="md:hidden">
                <InfoTip label={t("issuer")} text={row.issuer} />
              </span>
            </ItemTitle>
            <span className="hidden truncate text-xs font-normal text-muted-foreground md:block">
              {row.issuer}
            </span>
          </div>
        </div>

        <div className="grid gap-0.5 md:text-right">
          <span className="font-mono text-sm font-medium tabular-nums">
            {formatQuantity(row.quote.output, locale)}
          </span>
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {t("columnMinimum")}: {formatMinimum(row.quote, locale)}
          </span>
        </div>

        <div className="text-xs md:text-sm">
          <Availability row={row} />
        </div>
      </ItemContent>
      <dl className="grid w-full gap-1 border-t border-border pt-2 text-xs sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] sm:gap-3">
        <div>
          <dt className="text-muted-foreground">{t("issuerComparison.unitPrice")}</dt>
          <dd className="tabular-nums">{row.price ?? t("issuerComparison.unavailable")}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{t("issuerComparison.fees")}</dt>
          <dd className="tabular-nums">
            {costs.length
              ? costs.map(({ amount }) => formatQuantity(amount, locale)).join(" · ")
              : t("feesNotItemized")}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">
            {t(measured ? "issuerComparison.slippage" : "issuerComparison.receiveGap")}
          </dt>
          <dd className="tabular-nums">{impact}</dd>
        </div>
      </dl>
    </Item>
  );
}

export function QuoteComparisonTable({
  set,
  selected,
  now,
  isRequesting,
  onSelect,
}: {
  set: QuoteSet;
  selected: QuotedToken | null;
  now: number;
  isRequesting: boolean;
  onSelect: (quoteId: string) => void;
}) {
  const t = useTranslations("buyStock");
  const locale = useActiveLocale();
  const rows = comparisonRows(set, selected, now, locale);
  const selectedId = selected?.quoteId ?? "";

  return (
    <RadioGroup value={selectedId} onValueChange={onSelect} aria-label={t("chooseToken")}>
      <ItemGroup className="gap-3">
        {rows.map((row) => (
          <IssuerCard key={row.token} row={row} isRequesting={isRequesting} />
        ))}
      </ItemGroup>
    </RadioGroup>
  );
}
