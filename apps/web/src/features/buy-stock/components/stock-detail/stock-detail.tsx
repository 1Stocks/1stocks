"use client";

import { useState } from "react";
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
  const [chartStyle, setChartStyle] = useState<ChartStyle>("area");
  const [range, setRange] = useState<ChartRange>("1D");

  return (
    <div className="grid gap-6" aria-busy={flow.isRequesting}>
      <PriceHeader profile={profile} />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(20rem,0.9fr)]">
        <TradeChart
          tradingViewSymbol={profile.tradingViewSymbol}
          chartStyle={chartStyle}
          range={range}
          onStyle={setChartStyle}
          onRange={setRange}
        />
        <div className="grid gap-4">
          <TradePanel
            profile={profile}
            initialSide={initialSide}
            canQuote={canQuote}
            isRequesting={flow.isRequesting}
            requestError={flow.requestError}
            priceChange={flow.priceChange}
            onSubmit={flow.submitTrade}
            onAcceptPrice={flow.acceptPrice}
          />
          <ActivityFeed profile={profile} />
        </div>
      </div>
      <DetailTabs profile={profile} />
      <ActivityTables profile={profile} />
    </div>
  );
}
