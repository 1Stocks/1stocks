"use client";

import type { ReactNode, RefObject } from "react";
import Link from "next/link";
import { ArrowLeft, CircleCheck } from "lucide-react";
import { tokenRegistry } from "@1stocks/shared";
import { useTranslations } from "next-intl";
import { CardStack } from "@/components/common/card-stack";
import { ExternalLink } from "@/components/common/external-link";
import { IssuerLogo } from "@/components/common/issuer-logo";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { TransactionDetails } from "@/components/common/transaction-details";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatDecimalPoint } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import type { Review } from "../../model/buy-types";
import {
  formatIdr,
  formatMinimum,
  formatQuantity,
  formatQuoteTime,
} from "../../model/quote-format";
import { FeeBreakdown } from "../fee-breakdown";

export function PurchaseSuccess({
  devnetSignature,
  name,
  review,
  headingRef,
  onBack,
}: {
  devnetSignature?: string;
  name: string;
  review: Review;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onBack: () => void;
}) {
  const t = useTranslations("buyStock");
  const demo = useTranslations("demoBuy");
  const details = useTranslations("tradeDetails");
  const locale = useActiveLocale();
  const quote = review.quote;
  const issuer = tokenRegistry[quote.token].issuer;
  const ledger = review.set.data.cluster === "mock-ledger";

  return (
    <CardStack className="mx-auto w-full max-w-md">
      <Button variant="ghost" type="button" className="w-fit px-2" onClick={onBack}>
        <ArrowLeft />
        {t("backToStock")}
      </Button>

      <Card>
        <CardHeader className="justify-items-center gap-3 text-center">
          <div className="flex size-16 items-center justify-center rounded-full bg-primary/15 text-primary ring-1 ring-primary/25">
            <CircleCheck className="size-8" aria-hidden />
          </div>
          <CardTitle>
            <h1
              tabIndex={-1}
              ref={headingRef}
              className="text-xl font-semibold tracking-tight outline-none sm:text-2xl"
            >
              {devnetSignature
                ? review.set.side === "sell"
                  ? demo("mockSold", { name })
                  : demo("mockBought", { name })
                : ledger
                  ? t("issuerComparison.mockBought")
                  : review.set.side === "sell"
                    ? t("trade.justSoldTitle", { name })
                    : t("trade.justBoughtTitle", { name })}
            </h1>
          </CardTitle>
          <CardDescription className="max-w-sm text-balance">
            {devnetSignature
              ? demo("confirmed")
              : ledger
                ? t("issuerComparison.mockSummary")
                : t("previewSummary")}
          </CardDescription>
        </CardHeader>

        <CardContent className="grid gap-5">
          <dl className="text-sm">
            <SummaryRow
              label={review.set.side === "sell" ? t("trade.sharesSoldLabel") : t("rupiahAmount")}
              value={
                review.set.side === "sell"
                  ? formatDecimalPoint(review.set.amount, locale)
                  : formatIdr(review.set.amount, locale)
              }
              mono
            />
            <SummaryRow
              label={t("issuer")}
              value={
                <span className="inline-flex items-center justify-end gap-2">
                  <IssuerLogo issuer={issuer} />
                  <span className="text-end">{issuer}</span>
                </span>
              }
            />
            <SummaryRow
              label={t("estimatedReceived")}
              value={formatQuantity(quote.output, locale)}
              mono
            />
            <SummaryRow label={t("minimumReceived")} value={formatMinimum(quote, locale)} mono />
            <SummaryRow
              label={t("estimateTime")}
              value={t("timeWithZone", { time: formatQuoteTime(quote.fetchedAt, locale) })}
              mono
            />
          </dl>

          <TransactionDetails>
            <FeeBreakdown title={t("routeFees")} costs={quote.feeCosts} />
            <FeeBreakdown title={t("networkFees")} costs={quote.gasCosts} />
            {devnetSignature && (
              <>
                <dl>
                  <SummaryRow
                    label={details("hash")}
                    value={<span className="break-all select-all">{devnetSignature}</span>}
                    mono
                  />
                </dl>
                <ExternalLink
                  href={`https://explorer.solana.com/tx/${devnetSignature}?cluster=devnet`}
                >
                  {demo("explorer")}
                </ExternalLink>
              </>
            )}
          </TransactionDetails>
        </CardContent>

        <CardFooter className="flex-col gap-3">
          <div className="grid w-full gap-2 sm:grid-cols-2">
            <Button nativeButton={false} render={<Link href="/home" />} className="w-full">
              {t("backToHome")}
            </Button>
            <Button variant="secondary" type="button" onClick={onBack} className="w-full">
              {t("backToStock")}
            </Button>
          </div>
          {devnetSignature || ledger ? (
            <Button
              variant="link"
              nativeButton={false}
              render={
                <Link
                  href={review.set.side === "sell" ? "/history?jenis=jual" : "/history?jenis=beli"}
                />
              }
            >
              {t("issuerComparison.history")}
            </Button>
          ) : (
            <Button
              variant="link"
              nativeButton={false}
              render={<Link href="/demo-devnet" />}
              className="w-full"
            >
              {t("tryDevnet")}
            </Button>
          )}
        </CardFooter>
      </Card>
    </CardStack>
  );
}

function SummaryRow({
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
