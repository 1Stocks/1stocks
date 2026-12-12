"use client";

import { useEffect, useEffectEvent, type RefObject } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useActiveLocale } from "@/i18n/use-locale";
import type { OfferSummary, QuoteProblem, Step } from "../../model/buy-types";
import { isCurrentQuote } from "../../model/quote-display";
import { formatIdr } from "../../model/quote-format";
import { formatDecimalPoint } from "@/lib/formatters";
import { DecisionCallout } from "./components/decision-callout";
import { IssuerAnalysis } from "./components/issuer-analysis-card";
import { IssuerTermsTable } from "./components/issuer-terms-table";
import { MultichainQuotes } from "./components/multichain-quotes";
import { QuoteComparisonTable } from "./components/quote-comparison-table";
import { RequestError } from "../request-error";
import { ArrowLeft, RefreshCcw } from "lucide-react";
import { CardStack } from "@/components/common/card-stack";

export function CompareStep({
  symbol,
  name,
  step,
  now,
  isRequesting,
  requestError,
  summary,
  headingRef,
  onBack,
  onRefresh,
  onSelect,
  onReview,
}: {
  symbol: string;
  name: string;
  step: Extract<Step, { name: "compare" }>;
  now: number;
  isRequesting: boolean;
  requestError: QuoteProblem | null;
  summary: OfferSummary | null;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onBack: () => void;
  onRefresh: () => void;
  onSelect: (quoteId: string) => void;
  onReview: () => void;
}) {
  const t = useTranslations("buyStock");
  const locale = useActiveLocale();
  const canReview = step.selected !== null && isCurrentQuote(step.selected, now) && !isRequesting;
  const refresh = useEffectEvent(onRefresh);
  useEffect(() => {
    if (isRequesting || requestError || step.set.side !== "buy") return;
    const remaining = step.set.data.quotes
      .filter((quote) => quote.status === "quoted")
      .map((quote) => Date.parse(quote.expiresAt) - Date.now())
      .filter(Number.isFinite);
    if (!remaining.length) return;
    const delay = Math.max(5_000, Math.min(20_000, ...remaining) - 3_000);
    const refreshAt = Date.now() + delay;
    const update = () => {
      if (Date.now() >= refreshAt && document.visibilityState === "visible") refresh();
    };
    const timer = window.setTimeout(update, delay);
    document.addEventListener("visibilitychange", update);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, [step.set, isRequesting, requestError]);

  return (
    <CardStack>
      <div className="grid gap-2">
        <Button
          variant="ghost"
          type="button"
          className="w-fit px-2"
          disabled={isRequesting}
          onClick={onBack}
        >
          <ArrowLeft />
          {t("editAmount")}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">
            <h1 ref={headingRef} tabIndex={-1} className="outline-none">
              {t("compareTitle", { name })}
            </h1>
          </CardTitle>
          <CardDescription>{t("compareIntro")}</CardDescription>
        </CardHeader>

        <CardContent className="grid gap-4">
          <div className="flex items-center justify-between gap-3 rounded-xl bg-secondary px-4 pt-4 pb-3">
            <p className="font-mono text-2xl leading-tight font-semibold break-words tabular-nums sm:text-3xl">
              {step.set.side === "sell"
                ? formatDecimalPoint(step.set.amount, locale)
                : formatIdr(step.set.amount, locale)}
            </p>

            <Button
              variant="secondary"
              type="button"
              className="hidden sm:inline-block"
              disabled={isRequesting}
              onClick={onRefresh}
            >
              {isRequesting ? t("refreshing") : t("refreshEstimate")}
            </Button>

            <Button
              variant="secondary"
              size="icon"
              type="button"
              aria-label={t("refreshEstimate")}
              className="flex sm:hidden"
              disabled={isRequesting}
              onClick={onRefresh}
            >
              <RefreshCcw className={isRequesting ? "animate-spin" : ""} />
            </Button>
          </div>

          {step.set.side === "buy" && step.set.data.source === "mock" && (
            <p className="text-xs text-muted-foreground">{t("issuerComparison.demoExplanation")}</p>
          )}
          {step.set.side === "buy" && !requestError && (
            <p className="text-xs text-muted-foreground">{t("analysis.autoRefresh")}</p>
          )}
          {summary ? <DecisionCallout title={summary.title} detail={summary.detail} /> : null}

          <RequestError problem={requestError} />

          <QuoteComparisonTable
            set={step.set}
            selected={step.selected}
            now={now}
            isRequesting={isRequesting}
            onSelect={onSelect}
          />
        </CardContent>

        <CardFooter className="flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
          <p className="text-sm text-muted-foreground">{t("compareFootnote")}</p>
          <Button
            type="button"
            variant={step.set.side === "sell" ? "destructive" : "default"}
            disabled={!canReview}
            onClick={onReview}
          >
            {t("reviewEstimate")}
          </Button>
        </CardFooter>
      </Card>

      {step.set.side === "buy" &&
      (step.set.data.source === "LI.FI" || step.set.data.analysisProof) &&
      step.set.data.quotes.some(
        (quote) => quote.status === "quoted" && isCurrentQuote(quote, now),
      ) ? (
        <IssuerAnalysis set={step.set} symbol={symbol} />
      ) : null}

      {step.set.data.multichain ? (
        <MultichainQuotes preview={step.set.data.multichain} now={now} />
      ) : null}

      <IssuerTermsTable set={step.set} />
    </CardStack>
  );
}
