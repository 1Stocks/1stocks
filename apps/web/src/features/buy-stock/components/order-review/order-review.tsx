"use client";

import { useEffect, useState, type ReactNode, type RefObject } from "react";
import dynamic from "next/dynamic";
import { ArrowLeft, ArrowRight, Info } from "lucide-react";
import { issuerProfiles, tokenRegistry, type QuoteFee } from "@1stocks/shared";
import { useTranslations } from "next-intl";
import { formatCountdown } from "@/components/common/countdown";
import { ExternalLink } from "@/components/common/external-link";
import { IssuerLogo } from "@/components/common/issuer-logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import type { Locale } from "@/i18n/config";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatDecimalPoint, formatRupiah } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import type { DemoBuyConfig } from "@/types/devnet-buy";
import type { QuoteProblem, Review } from "../../model/buy-types";
import { issuerField, reviewRisk } from "../../model/issuer-copy";
import { feeName } from "../../model/offer-logic";
import { offerText } from "../../model/offer-text";
import type { QuotedToken } from "../../model/quote-display";
import { formatIdr, formatMinimum, formatQuantity } from "../../model/quote-format";
import { RequestError } from "../request-error";

const DevnetBuy = dynamic(() => import("../devnet-buy/devnet-buy").then((m) => m.DevnetBuy));

export function OrderReview({
  demo,
  name,
  review,
  isCurrent,
  isRequesting,
  requestError,
  headingRef,
  onBack,
  onConfirm,
}: {
  demo: DemoBuyConfig | null;
  name: string;
  review: Review;
  isCurrent: boolean;
  isRequesting: boolean;
  requestError: QuoteProblem | null;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onBack: () => void;
  onConfirm: () => void;
}) {
  const t = useTranslations("buyStock");
  const errors = useTranslations("errors");
  const d = useTranslations("demoBuy");
  const locale = useActiveLocale();
  const [buying, setBuying] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const quote = review.quote;
  const isBuy = review.set.side === "buy";
  const fees = [...quote.feeCosts, ...quote.gasCosts];
  const route = quote.router ? t("routeVia", { router: quote.router }) : t("routeDirect");
  const countdown = formatCountdown(new Date(quote.expiresAt).getTime(), now);
  const expired = !isCurrent || countdown === "00:00";
  const rate = tokenRate(quote, review.set.amount, review.set.side, locale);
  const separateSymbols = [
    ...new Set(fees.flatMap((fee) => (fee.included === false ? [fee.amount.symbol] : []))),
  ];

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  if (isBuy && buying && demo) {
    return (
      <Card className="mx-auto w-full max-w-md">
        <CardContent>
          <DevnetBuy config={demo} review={review} onBack={() => setBuying(false)} />
        </CardContent>
      </Card>
    );
  }

  const paid = isBuy
    ? formatIdr(review.set.amount, locale)
    : quote.spent
      ? formatQuantity(quote.spent, locale)
      : `${formatDecimalPoint(review.set.amount, locale)} ${quote.token}`;
  const received = formatQuantity(quote.output, locale);
  const feeHint = [
    t("feeIncluded"),
    ...separateSymbols.map((symbol) => t("feeSeparateHint", { symbol })),
  ].join(" ");

  return (
    <div className="mx-auto grid w-full max-w-md gap-3" aria-busy={isRequesting}>
      <Card>
        <CardHeader className="gap-3">
          <Button
            variant="ghost"
            type="button"
            className="w-fit px-2"
            disabled={isRequesting}
            onClick={onBack}
          >
            <ArrowLeft />
            {t("backToTokens")}
          </Button>
          <CardTitle>
            <h1
              tabIndex={-1}
              ref={headingRef}
              className="text-xl font-semibold tracking-tight outline-none sm:text-2xl"
            >
              {t("reviewTitle", { name })}
            </h1>
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 px-4 sm:px-6">
          <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 rounded-xl bg-secondary px-3 py-4">
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">{isBuy ? t("youPay") : t("youSell")}</p>
              <p className="font-mono text-lg leading-tight font-semibold break-words tabular-nums sm:text-xl">
                {paid}
              </p>
            </div>
            <ArrowRight className="size-4 text-muted-foreground" aria-hidden />
            <div className="min-w-0 text-end">
              <p className="text-xs text-muted-foreground">{t("youReceive")}</p>
              <p className="font-mono text-lg leading-tight font-semibold break-words tabular-nums sm:text-xl">
                {received}
              </p>
            </div>
          </div>
          {expired ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-fit"
              disabled={isRequesting}
              onClick={onConfirm}
            >
              {t("refreshEstimate")}
            </Button>
          ) : (
            <Badge variant="outline" className="w-fit font-mono tabular-nums">
              {t("validFor", { time: countdown.replace(/^0(?=\d:)/, "") })}
            </Badge>
          )}
          <dl>
            <ReviewRow
              label={
                <span className="inline-flex items-center gap-1">
                  {t("minimumReceived")}
                  <ClickTip label={t("minimumReceived")} text={t("slippageHint")} />
                </span>
              }
              value={formatMinimum(quote, locale)}
              mono
            />
            {rate ? (
              <ReviewRow
                label={t("tokenRate")}
                value={t("tokenRateValue", { token: quote.token, amount: rate })}
                mono
              />
            ) : null}
            <ReviewRow label={t("token")} value={quote.token} />
            <ReviewRow
              label={t("issuer")}
              value={
                <span className="inline-flex items-center justify-end gap-2">
                  <IssuerLogo issuer={tokenRegistry[quote.token].issuer} />
                  <span className="text-end">{tokenRegistry[quote.token].issuer}</span>
                </span>
              }
            />
            <ReviewRow label={t("instrument")} value={issuerField(quote.token, "instrument", t)} />
          </dl>
          <Collapsible>
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1 text-muted-foreground">
                {t("reviewFeeTotal")}
                <ClickTip label={t("reviewFeeTotal")} text={feeHint} />
              </span>
              <span className="font-mono tabular-nums">
                {includedTotal(fees, locale) ?? t("feesNotItemized")}
              </span>
            </div>
            <CollapsibleTrigger className="text-sm text-muted-foreground">
              {t("reviewFeeDetails")}
            </CollapsibleTrigger>
            <CollapsibleContent className="grid gap-2 pt-2">
              {fees.length === 0 ? (
                <p className="text-sm text-muted-foreground">{t("feesNotItemized")}</p>
              ) : (
                fees.map((fee, index) => (
                  <div
                    key={`${fee.name}-${index}`}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <span className="inline-flex items-center gap-1 text-muted-foreground">
                      {feeLabel(fee.name, t, errors)}
                      <ClickTip
                        label={feeLabel(fee.name, t, errors)}
                        text={feeStatus(fee.included, t)}
                      />
                    </span>
                    <span className="font-mono tabular-nums">
                      {formatQuantity(fee.amount, locale)}
                    </span>
                  </div>
                ))
              )}
            </CollapsibleContent>
          </Collapsible>
          <div className="rounded-lg bg-secondary px-3 py-2.5 text-sm">
            <p className="font-medium">{t("riskTitle")}</p>
            <p className="mt-1 text-muted-foreground">{reviewRisk(quote.token, t)}</p>
            <ExternalLink
              href={issuerProfiles[quote.token].documentUrl}
              className="mt-2 h-auto px-0"
            >
              {t("issuerDocument")}
            </ExternalLink>
          </div>
          <Collapsible>
            <CollapsibleTrigger className="text-sm text-muted-foreground">
              {t("sourceDetails")}
            </CollapsibleTrigger>
            <CollapsibleContent>
              <p className="pt-2 text-sm text-muted-foreground">
                {t("routeDetail", {
                  route,
                  input: formatQuantity(review.set.data.input, locale),
                })}
              </p>
            </CollapsibleContent>
          </Collapsible>
          <p className="text-sm text-muted-foreground">{t("orderNote")}</p>
          {!isCurrent ? (
            <p className="text-sm text-destructive" role="alert">
              {t("expiredContinue")}
            </p>
          ) : null}
          {isBuy ? (
            demo && BigInt(review.set.amount) <= 5_000_000n ? (
              <Button disabled={!isCurrent || isRequesting} onClick={() => setBuying(true)}>
                {d("title")}
              </Button>
            ) : (
              <p className="text-sm text-muted-foreground">{d(demo ? "limit" : "disabled")}</p>
            )
          ) : null}
          <RequestError problem={requestError} />
        </CardContent>
      </Card>
      <div className="sticky bottom-0 z-10 -mx-4 border-t border-border bg-background px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0 sm:pt-0 sm:pb-0">
        <Button
          type="button"
          className="w-full"
          variant={isBuy ? "default" : "destructive"}
          disabled={isRequesting}
          onClick={onConfirm}
        >
          {isRequesting ? t("refreshing") : isCurrent ? t("finishPreview") : t("refreshEstimate")}
        </Button>
      </div>
    </div>
  );
}

function ReviewRow({
  label,
  value,
  mono = false,
}: {
  label: ReactNode;
  value: ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border/60 py-2.5 last:border-b-0">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={cn("min-w-0 text-end", mono && "font-mono tabular-nums")}>{value}</dd>
    </div>
  );
}

function ClickTip({ label, text }: { label: string; text: string }) {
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
              onClick={() => setOpen((current) => !current)}
            />
          }
        >
          <Info className="size-3.5" aria-hidden />
        </TooltipTrigger>
        <TooltipContent className="max-w-64 text-left whitespace-normal">{text}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

function feeStatus(
  included: boolean | undefined,
  t: ReturnType<typeof useTranslations<"buyStock">>,
) {
  switch (included) {
    case undefined:
      return t("feeStatusUnknown");
    case true:
      return t("feeIncluded");
    case false:
      return t("feeExcluded");
    default: {
      const unreachable: never = included;
      return unreachable;
    }
  }
}

function feeLabel(
  name: string,
  buy: ReturnType<typeof useTranslations<"buyStock">>,
  errors: ReturnType<typeof useTranslations<"errors">>,
) {
  const label = feeName(name);
  if ("literal" in label) return label.literal;
  return offerText(label, buy, errors);
}

function includedTotal(fees: QuoteFee[], locale: Locale) {
  const included = fees.filter((fee) => fee.included);
  const first = included[0];
  if (!first) return null;
  const { symbol, decimals } = first.amount;
  if (!included.every((fee) => fee.amount.symbol === symbol && fee.amount.decimals === decimals)) {
    return null;
  }
  const sum = included.reduce((total, fee) => total + BigInt(fee.amount.amountAtomic), 0n);
  return formatQuantity({ symbol, mint: "", amountAtomic: sum.toString(), decimals }, locale);
}

function tokenRate(quote: QuotedToken, amount: string, side: "buy" | "sell", locale: Locale) {
  const direct = positiveRupiah(quote.idrxPerToken);
  if (direct !== null) return formatRupiah(direct, locale);
  const output = units(quote.output.amountAtomic, quote.output.decimals);
  if (output <= 0) return null;
  if (side === "buy") {
    const paid = Number(amount);
    if (paid > 0) return formatRupiah(Math.round(paid / output), locale);
  }
  if (quote.output.symbol === "IDRX" && quote.spent) {
    const spent = units(quote.spent.amountAtomic, quote.spent.decimals);
    const received = units(quote.output.amountAtomic, quote.output.decimals);
    if (spent > 0) return formatRupiah(Math.round(received / spent), locale);
  }
  return null;
}

function positiveRupiah(value: string) {
  if (!/^\d+(?:\.\d{1,2})?$/.test(value)) return null;
  const [whole, fraction = ""] = value.split(".");
  const hundredths = BigInt(whole) * 100n + BigInt((fraction + "00").slice(0, 2));
  if (hundredths <= 0n) return null;
  return hundredths / 100n;
}

function units(atomic: string, decimals: number) {
  const value = Number(atomic) / 10 ** decimals;
  return Number.isFinite(value) ? value : 0;
}
