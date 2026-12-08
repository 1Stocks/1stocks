"use client";

import type { BuyToken } from "@1stocks/shared";
import type { DemoBuyConfig } from "@/types/devnet-buy";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { canPreviewStock } from "@/features/account/model/session-policy";
import { useWalletSession } from "@/features/account/model/use-wallet-session";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { requestTradingProfile } from "@/services/trading-profile.service";
import type { TradeSide } from "./model/trade-amount";
import { CompareStep } from "./components/compare-step";
import { OrderReview } from "./components/order-review";
import { PurchaseSuccess } from "./components/purchase-success";
import { StockDetail } from "./components/stock-detail";
import { useBuyStock } from "./use-buy-stock";

type Props = {
  symbol: string;
  initialSide: TradeSide;
  demos: Record<BuyToken, DemoBuyConfig | null> | null;
};

export function BuyStockPage({ symbol, initialSide, demos }: Props) {
  const session = useWalletSession();
  const sessionKey = session.status === "signed-in" ? session.userId : session.status;
  const profile = useQuery({
    queryKey: ["trading-profile", symbol],
    queryFn: () => requestTradingProfile(symbol),
  });
  const t = useTranslations("buyStock");

  if (profile.isPending) {
    return (
      <div className="grid gap-4" aria-busy="true">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-[480px] w-full" />
      </div>
    );
  }
  if (profile.isError || !profile.data) {
    return (
      <Alert variant="destructive">
        <AlertTitle>{t("trade.loadFailedTitle")}</AlertTitle>
        <AlertDescription>{t("trade.loadFailed")}</AlertDescription>
      </Alert>
    );
  }

  return (
    <BuyStockFlow
      key={`${sessionKey}:${symbol}:${initialSide}`}
      symbol={symbol}
      demos={demos}
      initialSide={initialSide}
      profile={profile.data}
      canQuote={canPreviewStock(session.status)}
    />
  );
}

function BuyStockFlow({
  symbol,
  initialSide,
  demos,
  profile,
  canQuote,
}: Props & {
  profile: NonNullable<Awaited<ReturnType<typeof requestTradingProfile>>>;
  canQuote: boolean;
}) {
  const flow = useBuyStock(symbol);
  const step = flow.step;
  switch (step.name) {
    case "detail":
      return (
        <StockDetail flow={flow} profile={profile} initialSide={initialSide} canQuote={canQuote} />
      );
    case "compare":
      return (
        <CompareStep
          symbol={symbol}
          name={profile.shortName}
          step={step}
          now={flow.now}
          isRequesting={flow.isRequesting}
          requestError={flow.requestError}
          summary={flow.comparisonSummary}
          headingRef={flow.headingRef}
          onBack={flow.backToDetail}
          onRefresh={() => flow.reloadQuotes("compare")}
          onSelect={flow.selectQuote}
          onReview={flow.openReview}
        />
      );
    case "review":
      return (
        <OrderReview
          demo={demos?.[step.review.quote.token] ?? null}
          name={profile.shortName}
          review={step.review}
          isCurrent={flow.isReviewCurrent}
          isRequesting={flow.isRequesting}
          requestError={flow.requestError}
          headingRef={flow.headingRef}
          onBack={flow.backToCompare}
          onConfirm={flow.confirm}
        />
      );
    case "result":
      return (
        <PurchaseSuccess
          name={profile.shortName}
          review={step.review}
          headingRef={flow.headingRef}
          onBack={flow.backToDetail}
        />
      );
    default: {
      const unreachable: never = step;
      return unreachable;
    }
  }
}
