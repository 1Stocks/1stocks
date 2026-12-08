"use client";

import type { SupportedSymbol } from "@1stocks/asset-catalog/supported-stocks";
import { canPreviewStock } from "@/features/account/model/session-policy";
import { useWalletSession } from "@/features/account/model/use-wallet-session";
import { CompareStep } from "./components/compare-step";
import { OrderReview } from "./components/order-review";
import { PurchaseSuccess } from "./components/purchase-success";
import { StockDetail } from "./components/stock-detail";
import { useBuyStock } from "./use-buy-stock";

type Props = {
  symbol: SupportedSymbol;
  demos: Record<"AAPLx" | "AAPLon", import("@/types/devnet-buy").DemoBuyConfig | null>;
};
export function BuyStockPage({ symbol, demos }: Props) {
  const session = useWalletSession();
  const sessionKey = session.status === "signed-in" ? session.userId : session.status;
  return (
    <BuyStockFlow
      key={sessionKey}
      symbol={symbol}
      demos={demos}
      canQuote={canPreviewStock(session.status)}
    />
  );
}

function BuyStockFlow({ symbol, canQuote, demos }: Props & { canQuote: boolean }) {
  const flow = useBuyStock(symbol);
  const step = flow.step;
  switch (step.name) {
    case "detail":
      return <StockDetail flow={flow} canQuote={canQuote} />;
    case "compare":
      return (
        <CompareStep
          symbol={symbol}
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
          demo={demos[step.review.quote.token]}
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
