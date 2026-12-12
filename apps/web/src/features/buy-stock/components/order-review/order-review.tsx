"use client";

import { useEffect, useState, type ReactNode, type RefObject } from "react";
import dynamic from "next/dynamic";
import { ArrowLeft, Info } from "lucide-react";
import { issuerProfiles, tokenRegistry, type QuoteFee } from "@1stocks/shared";
import { useTranslations } from "next-intl";
import { formatCountdown } from "@/components/common/countdown";
import { DevnetConsentButton } from "@/components/common/devnet-consent-button";
import { ExternalLink } from "@/components/common/external-link";
import { IssuerLogo } from "@/components/common/issuer-logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TransactionDetails } from "@/components/common/transaction-details";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import type { Locale } from "@/i18n/config";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatDecimalPoint } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import type { MockDevnetSigner } from "@/types/mock-devnet.types";
import type { DemoBuyConfig } from "@/types/devnet-buy";
import type { QuoteProblem, Review } from "../../model/buy-types";
import { issuerField, reviewRisk } from "../../model/issuer-copy";
import { feeName } from "../../model/offer-logic";
import { offerText } from "../../model/offer-text";
import { formatIdr, formatMinimum, formatQuantity, quoteRate } from "../../model/quote-format";
import { RequestError } from "../request-error";
import { CardStack } from "@/components/common/card-stack";

const MockDevnetConfirm = dynamic(() =>
  import("./components/mock-devnet-confirm").then((m) => m.MockDevnetConfirm),
);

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
  onRefresh,
  onConfirm,
  owner,
  managed,
}: {
  demo: DemoBuyConfig | null;
  name: string;
  review: Review;
  isCurrent: boolean;
  isRequesting: boolean;
  requestError: QuoteProblem | null;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onBack: () => void;
  onRefresh: () => void;
  onConfirm: (sign?: MockDevnetSigner) => void;
  owner?: string;
  managed?: boolean;
}) {
  const t = useTranslations("buyStock");
  const details = useTranslations("tradeDetails");
  const errors = useTranslations("errors");
  const d = useTranslations("demoBuy");
  const locale = useActiveLocale();
  const [buying, setBuying] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const quote = review.quote;
  const devnet = review.set.data.cluster === "solana-devnet";
  const ledger = review.set.data.cluster === "mock-ledger";
  const isBuy = review.set.side === "buy";
  const fees = [...quote.feeCosts, ...quote.gasCosts];
  const route = quote.router ? t("routeVia", { router: quote.router }) : t("routeDirect");
  const countdown = formatCountdown(new Date(quote.expiresAt).getTime(), now);
  const expired = !isCurrent || countdown === "00:00";
  const rate = quoteRate(quote, review.set.amount, review.set.side, locale);
  const separateSymbols = [
    ...new Set(fees.flatMap((fee) => (fee.included === false ? [fee.amount.symbol] : []))),
  ];

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  if (isBuy && !devnet && !ledger && buying && demo) {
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
    <CardStack className="mx-auto w-full max-w-md" aria-busy={isRequesting}>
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

      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">
            <h1 ref={headingRef} tabIndex={-1} className="outline-none">
              {t("reviewTitle", { name })}
            </h1>
          </CardTitle>
          {devnet && (
            <p className="text-sm text-muted-foreground">
              {managed || !isBuy ? details("reviewDevnet") : d("mockReviewIntro")}
            </p>
          )}
          {review.refreshed && !expired && (
            <p className="text-sm text-muted-foreground" role="status">
              {t("issuerComparison.requote")}
            </p>
          )}
        </CardHeader>

        <CardContent className="grid gap-5">
          <div className="flex flex-col items-center gap-3 rounded-xl bg-secondary px-4 pt-4 pb-3">
            <p className="font-mono text-2xl leading-tight font-semibold break-words tabular-nums sm:text-3xl">
              {paid}
            </p>

            {expired ? (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="w-fit"
                disabled={isRequesting}
                onClick={onRefresh}
              >
                {t("refreshEstimate")}
              </Button>
            ) : (
              <Badge variant="outline" className="w-fit font-mono tabular-nums">
                {t("validFor", { time: countdown.replace(/^0(?=\d:)/, "") })}
              </Badge>
            )}
          </div>

          <dl>
            <ReviewRow label={t("estimatedReceived")} value={received} mono />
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
            <ReviewRow
              label={t("instrument")}
              value={devnet ? d("mockAsset") : issuerField(quote.token, "instrument", t)}
            />
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="grid gap-5">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-5">
              <span className="inline-flex items-center gap-1 text-muted-foreground">
                {t("reviewFeeTotal")}
                <ClickTip label={t("reviewFeeTotal")} text={feeHint} />
              </span>
              <span className="font-mono tabular-nums">
                {includedTotal(fees, locale) ?? t("feesNotItemized")}
              </span>
            </div>
          </div>

          {devnet ? (
            <p className="text-sm text-muted-foreground">
              {details("gas")} · {details("sponsored")}
            </p>
          ) : quote.token !== "AAPLB" ? (
            <div className="rounded-lg bg-secondary px-3 py-2.5 text-sm">
              <p className="font-medium">{t("riskTitle")}</p>
              <p className="mt-1 text-muted-foreground">{reviewRisk(quote.token, t)}</p>
              <ExternalLink href={issuerProfiles[quote.token].documentUrl} className="mt-2">
                {t("issuerDocument")}
              </ExternalLink>
            </div>
          ) : null}
          <TransactionDetails>
            <dl>
              <ReviewRow
                label={details("network")}
                value={devnet ? "Solana Devnet" : ledger ? details("demoNetwork") : "Solana"}
              />
              {owner && (
                <ReviewRow
                  label={details("wallet")}
                  value={<span className="break-all">{owner}</span>}
                  mono
                />
              )}
              {quote.estimatedSlippageBps != null && (
                <ReviewRow
                  label={details("slippage")}
                  value={`${formatDecimalPoint(String(quote.estimatedSlippageBps / 100), locale)}%`}
                  mono
                />
              )}
              {devnet && <ReviewRow label={details("gas")} value={details("sponsored")} />}
            </dl>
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
            <p className="text-muted-foreground">
              {t("routeDetail", {
                route,
                input: quote.spent ? formatQuantity(quote.spent, locale) : paid,
              })}
            </p>
          </TransactionDetails>
          {!devnet && !ledger && <p className="text-sm text-muted-foreground">{t("orderNote")}</p>}
          {!isCurrent ? (
            <p className="text-sm text-destructive" role="alert">
              {t("expiredContinue")}
            </p>
          ) : null}
          {isBuy && !devnet && !ledger ? (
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
        {devnet && managed && !expired ? (
          <DevnetConsentButton disabled={isRequesting} confirm={() => onConfirm()}>
            {isRequesting ? d("preparing") : details(isBuy ? "confirmBuy" : "confirmSell")}
          </DevnetConsentButton>
        ) : devnet && !expired ? (
          <MockDevnetConfirm disabled={isRequesting} confirm={onConfirm}>
            {isRequesting
              ? d("preparing")
              : isBuy
                ? d("mockAuthorize", { name })
                : details("confirmSell")}
          </MockDevnetConfirm>
        ) : (
          <Button
            type="button"
            size={"xl"}
            className="w-full"
            variant={isBuy ? "default" : "destructive"}
            disabled={isRequesting}
            onClick={expired ? onRefresh : () => onConfirm()}
          >
            {isRequesting
              ? t("refreshing")
              : expired
                ? t("refreshEstimate")
                : ledger
                  ? t(isBuy ? "issuerComparison.mockReview" : "issuerComparison.mockSellReview")
                  : t("finishPreview")}
          </Button>
        )}
      </div>
    </CardStack>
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
