"use client";

import { useState, type RefObject } from "react";
import { ArrowLeft } from "lucide-react";
import { issuerProfiles, tokenRegistry } from "@1stocks/shared";
import { useTranslations } from "next-intl";
import { DetailList, DetailRow } from "@/components/common/detail-list";
import { ExternalLink } from "@/components/common/external-link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useActiveLocale } from "@/i18n/use-locale";
import type { QuoteProblem, Review } from "../../model/buy-types";
import { issuerField, reviewRisk } from "../../model/issuer-copy";
import { formatDecimalPoint } from "@/lib/formatters";
import {
  formatIdr,
  formatMinimum,
  formatQuantity,
  formatQuoteTime,
} from "../../model/quote-format";
import { FeeBreakdown } from "../fee-breakdown";
import { RequestError } from "../request-error";

import dynamic from "next/dynamic";
import type { DemoBuyConfig } from "@/types/devnet-buy";
import type { MockDevnetSigner } from "@/types/mock-devnet.types";
const DevnetBuy = dynamic(() => import("../devnet-buy/devnet-buy").then((m) => m.DevnetBuy));
const MockDevnetConfirm = dynamic(() =>
  import("./components/mock-devnet-confirm").then((m) => m.MockDevnetConfirm),
);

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
  onConfirm: (sign?: MockDevnetSigner) => void;
}) {
  const t = useTranslations("buyStock");
  const [buying, setBuying] = useState(false);
  const d = useTranslations("demoBuy");
  const locale = useActiveLocale();
  const quote = review.quote;
  const isBuy = review.set.side === "buy";
  const devnet = review.set.data.cluster === "solana-devnet";
  const route = quote.router ? t("routeVia", { router: quote.router }) : t("routeDirect");
  if (isBuy && buying && demo)
    return (
      <Card className="mx-auto w-full max-w-lg">
        <CardContent>
          <DevnetBuy config={demo} review={review} onBack={() => setBuying(false)} />
        </CardContent>
      </Card>
    );
  return (
    <Card className="mx-auto w-full max-w-lg" aria-busy={isRequesting}>
      <CardHeader>
        <Button variant="link" type="button" disabled={isRequesting} onClick={onBack}>
          <ArrowLeft />
          {t("backToTokens")}
        </Button>
        <CardTitle>
          <h1
            tabIndex={-1}
            ref={headingRef}
            className="text-2xl font-semibold tracking-tight outline-none"
          >
            {t("reviewTitle", { name })}
          </h1>
        </CardTitle>
        <CardDescription>{t("reviewIntro")}</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <DetailList>
          <DetailRow
            label={review.set.side === "sell" ? t("trade.sharesSoldLabel") : t("rupiahAmount")}
            value={
              review.set.side === "sell"
                ? formatDecimalPoint(review.set.amount, locale)
                : formatIdr(review.set.amount, locale)
            }
            mono
          />
          <DetailRow label={t("token")} value={quote.token} />
          <DetailRow label={t("issuer")} value={tokenRegistry[quote.token].issuer} />
          <DetailRow
            label={t("instrument")}
            value={
              devnet || quote.token === "AAPLB"
                ? d("mockAsset")
                : issuerField(quote.token, "instrument", t)
            }
          />
          <DetailRow
            label={t("estimatedReceived")}
            value={<strong>{formatQuantity(quote.output, locale)}</strong>}
            mono
          />
          <DetailRow label={t("minimumReceived")} value={formatMinimum(quote, locale)} mono />
          <DetailRow
            label={t("estimateStatus")}
            value={
              <span className={isCurrent ? "text-primary" : "text-destructive"}>
                {isCurrent
                  ? t("validUntil", { time: formatQuoteTime(quote.expiresAt, locale) })
                  : t("expired")}
              </span>
            }
          />
        </DetailList>
        <FeeBreakdown title={t("routeFees")} costs={quote.feeCosts} />
        <FeeBreakdown title={t("networkFees")} costs={quote.gasCosts} />
        <div className="grid gap-2 border-t pt-3">
          <h3 className="text-sm font-medium">{t("riskTitle")}</h3>
          {devnet || quote.token === "AAPLB" ? (
            <p className="text-sm text-muted-foreground">{d("sponsored")}</p>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">{reviewRisk(quote.token, t)}</p>
              <ExternalLink href={issuerProfiles[quote.token].documentUrl}>
                {t("issuerDocument")}
              </ExternalLink>
            </>
          )}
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
        {!devnet && <p className="text-sm text-muted-foreground">{t("orderNote")}</p>}
        {!isCurrent ? (
          <p className="text-sm text-destructive" role="alert">
            {t("expiredContinue")}
          </p>
        ) : null}
        {isBuy && !devnet ? (
          demo && BigInt(review.set.amount) <= 5000000n ? (
            <Button disabled={!isCurrent || isRequesting} onClick={() => setBuying(true)}>
              {d("title")}
            </Button>
          ) : (
            <p className="text-sm text-muted-foreground">{d(demo ? "limit" : "disabled")}</p>
          )
        ) : null}
        <RequestError problem={requestError} />
        {devnet && isCurrent ? (
          <MockDevnetConfirm disabled={isRequesting} confirm={onConfirm}>
            {isRequesting ? d("preparing") : d("authorize")}
          </MockDevnetConfirm>
        ) : (
          <Button
            type="button"
            className="w-full"
            disabled={isRequesting}
            onClick={() => onConfirm()}
          >
            {isRequesting ? t("refreshing") : isCurrent ? t("finishPreview") : t("refreshEstimate")}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
