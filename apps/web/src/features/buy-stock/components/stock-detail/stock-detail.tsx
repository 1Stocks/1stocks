"use client";

import { useTranslations } from "next-intl";
import { SignInButton } from "@/features/account/components/sign-in-button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { BuyStockController } from "../../use-buy-stock";
import { AmountForm } from "./components/amount-form";
import { OfferSummary } from "./components/offer-summary";
import { StockOverview } from "./components/stock-overview";
import { BuyPanelHeading, TradingHeader } from "../trading-header";

export function StockDetail({ flow, canQuote }: { flow: BuyStockController; canQuote: boolean }) {
  const t = useTranslations("buyStock");
  const offer = flow.step.name === "detail" ? flow.step.offer : undefined;
  return (
    <div className="grid gap-6" aria-busy={flow.isRequesting}>
      <TradingHeader />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.8fr)_minmax(20rem,1fr)]">
        <div className="order-2 lg:order-1">
          <StockOverview />
        </div>
        <div className="order-1 grid gap-4 lg:order-2">
          {canQuote ? (
            <AmountForm
              form={flow.form}
              presets={flow.presets}
              isRequesting={flow.isRequesting}
              requestError={flow.requestError}
              hasOffer={Boolean(offer)}
              inputRef={flow.amountInputRef}
              onSubmit={flow.submitAmount}
              onAmountChange={flow.editAmount}
              onPreset={flow.choosePreset}
            />
          ) : (
            <Card aria-label={t("previewAccess")}>
              <CardHeader>
                <BuyPanelHeading />
              </CardHeader>
              <CardContent>
                <SignInButton variant="default" shape="pill" className="w-full" />
              </CardContent>
            </Card>
          )}
          {flow.offerSummary ? (
            <OfferSummary
              summary={flow.offerSummary}
              isRequesting={flow.isRequesting}
              onReview={flow.openReview}
              onCompare={flow.openCompare}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
