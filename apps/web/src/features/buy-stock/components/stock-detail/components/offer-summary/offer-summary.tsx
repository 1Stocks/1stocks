"use client";

import { tokenRegistry } from "@1stocks/shared";
import { useTranslations } from "next-intl";
import { DetailList, DetailRow } from "@/components/common/detail-list";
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
import type { OfferSummary } from "../../../../model/buy-types";
import { offerText } from "../../../../model/offer-text";
import { formatQuantity } from "../../../../model/quote-format";

export function OfferSummary({
  summary,
  isRequesting,
  onReview,
  onCompare,
}: {
  summary: OfferSummary;
  isRequesting: boolean;
  onReview: () => void;
  onCompare: () => void;
}) {
  const t = useTranslations("buyStock");
  const errors = useTranslations("errors");
  const locale = useActiveLocale();
  const quote = summary.quote;
  return (
    <section aria-label={t("evaluationResult")} aria-live="polite">
      <Card>
        <CardHeader>
          <CardTitle>{offerText(summary.title, t, errors)}</CardTitle>
          <CardDescription>{offerText(summary.detail, t, errors)}</CardDescription>
        </CardHeader>
        {quote ? (
          <CardContent>
            <DetailList>
              <DetailRow label={t("issuer")} value={tokenRegistry[quote.token].issuer} />
              <DetailRow
                label={t("estimatedReceived")}
                value={formatQuantity(quote.output, locale)}
                numeric
              />
            </DetailList>
          </CardContent>
        ) : null}
        <CardFooter className="flex-col items-stretch gap-2">
          {quote ? (
            <Button type="button" disabled={isRequesting} onClick={onReview}>
              {t("reviewEstimate")}
            </Button>
          ) : null}
          <Button
            type="button"
            variant={quote ? "secondary" : "default"}
            disabled={isRequesting}
            onClick={onCompare}
          >
            {t("compareIssuers")}
          </Button>
        </CardFooter>
      </Card>
    </section>
  );
}
