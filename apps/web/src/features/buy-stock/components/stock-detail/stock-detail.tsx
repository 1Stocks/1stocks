"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import type { BuyStockController } from "../../use-buy-stock";
import type { TradingProfile } from "@/types/trading-profile.types";
import type { TradeSide } from "../../model/trade-amount";
import { ActivityFeed } from "./components/activity-feed";
import { ActivityTables } from "./components/activity-tables";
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
}: {
  flow: BuyStockController;
  profile: TradingProfile;
  initialSide: TradeSide;
  canQuote: boolean;
}) {
  const t = useTranslations("buyStock");
  const [chartStyle, setChartStyle] = useState<ChartStyle>("area");
  const [range, setRange] = useState<ChartRange>("1M");

  return (
    <div
      className="mx-auto grid w-full max-w-[1149px] min-w-0 gap-[18px] pt-[22px] pb-12"
      aria-busy={flow.isRequesting}
    >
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
        <div className="grid min-w-0 gap-3">
          <TradeChart
            tradingViewSymbol={profile.tradingViewSymbol}
            chartStyle={chartStyle}
            range={range}
            onStyle={setChartStyle}
            onRange={setRange}
          />
          <DetailTabs profile={profile} />
        </div>
        <div className="grid min-w-0 gap-3">
          <TradePanel
            profile={profile}
            initialSide={initialSide}
            canQuote={canQuote}
            isRequesting={flow.isRequesting}
            requestError={flow.requestError}
            priceChange={flow.priceChange}
            onSubmit={flow.submitTrade}
            onAcceptPrice={flow.acceptPrice}
            onRetry={flow.dismissError}
          />
          <ActivityFeed profile={profile} />
        </div>
      </div>
      <ActivityTables profile={profile} pending={flow.isRequesting} />
    </div>
  );
}
