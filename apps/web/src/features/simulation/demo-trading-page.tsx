"use client";

import Link from "next/link";
import { useState } from "react";
import type {
  ChartStyle,
  ChartRange,
} from "@/features/buy-stock/components/stock-detail/components/stock-overview/components/symbol-overview-chart";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TradeChart } from "@/features/buy-stock/components/stock-detail/components/trade-chart";
import { AccountOverview } from "./components/account-overview";
import { Earn } from "./components/earn";
import { Deposit, Payment } from "./components/funding";
import { History } from "./components/history";
import { Compare } from "./components/market-screens";
import { SimulatedOrder, StockTrading } from "./components/stock-trading";
import { getStock } from "./model/market";
import { appPathForScenario } from "./model/scenario-routes";
import type { Go, ScreenState } from "./model/simulation-types";
import { useDemoAccount } from "./model/use-demo-account";
import { useSimulation } from "./use-simulation";

export function DemoTradingPage({
  screen,
  ui = {},
}: {
  screen: "stock" | "earn" | "portfolio" | "history" | "deposit";
  ui?: ScreenState;
}) {
  const router = useRouter();
  const [chartStyle, setChartStyle] = useState<ChartStyle>("area");
  const [range, setRange] = useState<ChartRange>("1M");
  const t = useTranslations("product");
  const history = useTranslations("history");
  const copy = useTranslations("simulation");
  const demo = useDemoAccount();
  const flow = useSimulation({ screen, ui, account: demo.account }, demo);

  const go: Go = (next, changes, account) => {
    if (next === "portfolio" && screen !== "portfolio") {
      router.push("/portfolio?demo=1");
    } else if (next === "deposit" && screen !== "deposit") {
      router.push("/deposit?demo=1");
    } else if (next === "history" && screen !== "history") {
      router.push("/history?demo=1");
    } else if (next === "stock" && changes?.sym && changes.sym !== ui.sym) {
      router.push(appPathForScenario("stock", changes.sym));
    } else if (next === "markets" || next === "help" || (next === "earn" && screen !== "earn")) {
      router.push(appPathForScenario(next));
    } else {
      flow.go(next, changes, account);
    }
  };
  const props = { ...flow, go };
  const stock = getStock(flow.ui.sym);
  return (
    <div className="grid min-w-0 gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge variant="warning">{copy("copy.simulation_no_real_funds")}</Badge>
        <div className="flex flex-wrap gap-3">
          <Button
            variant="link"
            nativeButton={false}
            render={<Link href={screen === "history" ? "/history" : "/history?demo=1"} />}
            className="h-auto px-0"
          >
            {history(screen === "history" ? "openHistory" : "openDemoHistory")}
          </Button>
          <Button
            variant="link"
            nativeButton={false}
            render={<Link href={screen === "portfolio" ? "/portfolio" : "/portfolio?demo=1"} />}
            className="h-auto px-0"
          >
            {t(screen === "portfolio" ? "openPortfolio" : "demoPortfolio")}
          </Button>
        </div>
      </div>
      {flow.screen === "stock" && (
        <StockTrading
          {...props}
          chart={
            <TradeChart
              tradingViewSymbol={`${stock.exchange}:${stock.symbol}`}
              chartStyle={chartStyle}
              range={range}
              onStyle={setChartStyle}
              onRange={setRange}
            />
          }
        />
      )}
      {flow.screen === "compare" && <Compare {...props} />}
      {(flow.screen === "review" || flow.screen === "success") && (
        <SimulatedOrder key={flow.screen} {...props} />
      )}
      {flow.screen === "portfolio" && <AccountOverview {...props} />}
      {flow.screen === "history" && <History {...props} />}
      {flow.screen === "deposit" && <Deposit {...props} />}
      {flow.screen === "pay" && <Payment {...props} />}
      {flow.screen === "earn" && <Earn {...props} />}
    </div>
  );
}
