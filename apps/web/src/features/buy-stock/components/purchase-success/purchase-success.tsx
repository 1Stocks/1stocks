"use client";

import type { RefObject } from "react";
import Link from "next/link";
import { CircleCheck } from "lucide-react";
import { tokenRegistry } from "@1stocks/shared";
import { useTranslations } from "next-intl";
import { DetailList, DetailRow } from "@/components/common/detail-list";
import { IssuerLogo } from "@/components/common/issuer-logo";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { useActiveLocale } from "@/i18n/use-locale";
import type { Review } from "../../model/buy-types";
import { formatDecimalPoint } from "@/lib/formatters";
import {
  formatIdr,
  formatMinimum,
  formatQuantity,
  formatQuoteTime,
} from "../../model/quote-format";
import { FeeBreakdown } from "../fee-breakdown";

export function PurchaseSuccess({
  name,
  review,
  headingRef,
  onBack,
}: {
  name: string;
  review: Review;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onBack: () => void;
}) {
  const t = useTranslations("buyStock");
  const locale = useActiveLocale();
  const quote = review.quote;
  return (
    <div className="mx-auto grid w-full max-w-md gap-4">
      <Empty className="border bg-card">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <CircleCheck />
          </EmptyMedia>
          <EmptyTitle>
            <h1
              tabIndex={-1}
              ref={headingRef}
              className="text-2xl font-semibold tracking-tight outline-none"
            >
              {review.set.side === "sell"
                ? t("trade.justSoldTitle", { name })
                : t("trade.justBoughtTitle", { name })}
            </h1>
          </EmptyTitle>
          <EmptyDescription>{t("previewSummary")}</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <DetailList className="text-left">
            <DetailRow
              label={review.set.side === "sell" ? t("trade.sharesSoldLabel") : t("rupiahAmount")}
              value={
                review.set.side === "sell"
                  ? formatDecimalPoint(review.set.amount, locale)
                  : formatIdr(review.set.amount, locale)
              }
              mono
            />
            <DetailRow
              label={t("issuer")}
              value={
                <span className="inline-flex items-center gap-2">
                  <IssuerLogo issuer={tokenRegistry[quote.token].issuer} />
                  {tokenRegistry[quote.token].issuer}
                </span>
              }
            />
            <DetailRow
              label={t("estimatedReceived")}
              value={formatQuantity(quote.output, locale)}
              mono
            />
            <DetailRow label={t("minimumReceived")} value={formatMinimum(quote, locale)} mono />
            <DetailRow
              label={t("estimateTime")}
              value={t("timeWithZone", { time: formatQuoteTime(quote.fetchedAt, locale) })}
            />
          </DetailList>
          <Collapsible className="w-full text-left">
            <CollapsibleTrigger className="text-sm text-muted-foreground">
              {t("feeDetails")}
            </CollapsibleTrigger>
            <CollapsibleContent>
              <FeeBreakdown title={t("routeFees")} costs={quote.feeCosts} />
              <FeeBreakdown title={t("networkFees")} costs={quote.gasCosts} />
            </CollapsibleContent>
          </Collapsible>
          <div className="flex flex-wrap justify-center gap-2">
            <Button nativeButton={false} render={<Link href="/home" />}>
              {t("backToHome")}
            </Button>
            <Button variant="secondary" type="button" onClick={onBack}>
              {t("backToStock")}
            </Button>
            <Button variant="link" nativeButton={false} render={<Link href="/demo-devnet" />}>
              {t("tryDevnet")}
            </Button>
          </div>
        </EmptyContent>
      </Empty>
    </div>
  );
}
