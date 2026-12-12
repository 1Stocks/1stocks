"use client";

import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";
import type { BuyStockController } from "../../use-buy-stock";
import type { TradingProfile } from "@/types/trading-profile.types";
import type { TradeSide } from "../../model/trade-amount";
import { CardStack } from "@/components/common/card-stack";
import { ActivityFeed } from "./components/activity-feed";
import { DetailTabs } from "./components/detail-tabs";
import { PriceHeader } from "./components/price-header";
import { TradeChart } from "./components/trade-chart";
import { TradePanel } from "./components/trade-panel";
import type {
  ChartRange,
  ChartStyle,
} from "./components/stock-overview/components/symbol-overview-chart";

const card = "rounded-xl border border-border-card bg-card";

export function StockDetail({
  flow,
  profile,
  initialSide,
  canQuote,
  initialAmount,
}: {
  flow: Pick<
    BuyStockController,
    "submitTrade" | "isRequesting" | "priceChange" | "requestError" | "acceptPrice" | "dismissError"
  >;
  profile: TradingProfile;
  initialSide: TradeSide;
  canQuote: boolean;
  initialAmount?: string;
}) {
  const details = useTranslations("tradeDetails");
  const t = useTranslations("buyStock");
  const [chartStyle, setChartStyle] = useState<ChartStyle>("area");
  const [range, setRange] = useState<ChartRange>("1M");

  return (
    <div className="grid min-w-0 gap-[18px]" aria-busy={flow.isRequesting}>
      {profile.accountRestricted ? (
        <div className={`${card} bg-compliance px-5 py-3 text-compliance-foreground`}>
          <p className="text-[13.5px] leading-[20.25px] font-semibold text-warning">
            {t("trade.accountRestrictedTitle")}
          </p>
          <p className="text-[13px] leading-[20.25px]">{t("trade.complianceBody")}</p>
        </div>
      ) : null}

      <PriceHeader profile={profile} />
      <div className="grid min-w-0 items-start gap-[18px] lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <CardStack className="min-w-0">
          <TradeChart
            tradingViewSymbol={profile.tradingViewSymbol}
            chartStyle={chartStyle}
            range={range}
            onStyle={setChartStyle}
            onRange={setRange}
          />
          <DetailTabs profile={profile} pending={flow.isRequesting} />
        </CardStack>
        <CardStack className="min-w-0">
          <TradePanel
            profile={profile}
            initialSide={initialSide}
            initialAmount={initialAmount}

            canQuote={canQuote}
            isRequesting={flow.isRequesting}
            requestError={flow.requestError}
            priceChange={flow.priceChange}
            onSubmit={flow.submitTrade}
            onAcceptPrice={flow.acceptPrice}
            onRetry={flow.dismissError}
          />
          <div className="flex flex-wrap gap-4 px-1 text-sm">
            <Link className="text-primary hover:underline" href={`/earn?symbol=${profile.ticker}`}>
              {details("earn", { symbol: profile.ticker })}
            </Link>
          </div>
          <ActivityFeed profile={profile} />
        </CardStack>
      </div>
    </div>
  );
}
