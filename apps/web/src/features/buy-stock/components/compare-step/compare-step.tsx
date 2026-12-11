"use client";

import type { RefObject } from "react";
import { useTranslations } from "next-intl";
import { BackLink } from "@/components/common/back-link";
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
import { cn } from "@/lib/utils";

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
  const analysisKey =
    step.set.data.quotes
      .map((quote) => (quote.status === "quoted" ? quote.quoteId : quote.token))
      .join(":") + (step.set.data.multichain?.benchmark?.fetchedAt ?? "");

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
          <CardTitle className="text-lg font-semibold">{t("compareTitle", { name })}</CardTitle>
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
              className="flex sm:hidden"
              disabled={isRequesting}
              onClick={onRefresh}
            >
              <RefreshCcw className={isRequesting ? "animate-spin" : ""} />
            </Button>
          </div>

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

      {step.set.data.multichain ? (
        <MultichainQuotes preview={step.set.data.multichain} now={now} />
      ) : null}

      <IssuerTermsTable set={step.set} />

      {step.set.side === "buy" ? (
        <IssuerAnalysis key={analysisKey} amount={step.set.amount} symbol={symbol} />
      ) : null}
    </CardStack>
  );
}
