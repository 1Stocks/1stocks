import { SparklineSvg } from "@/components/common/sparkline-svg";
import { Search } from "lucide-react";
import { StockLogo } from "@/components/common/stock-logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { demoStocks, exampleOffers, fx } from "../../model/market";
import type { ScreenProps } from "../../model/simulation-types";
import { useSimulationCopy } from "../../model/use-simulation-copy";
import { Amount, Choice, Panel, PreviewTitle } from "@/components/common/product-controls";

export function Markets({ ui, go, update }: ScreenProps) {
  const { t, rp, number } = useSimulationCopy();
  const query = ui.q?.trim().toLowerCase() ?? "";
  const sector = ui.sec ?? "all";
  const limit = ui.mkN ?? 20;
  const exchange = ui.exchange ?? "all";
  const filtered = demoStocks.filter(
    ({ symbol, name, sector: group, exchange: listing }) =>
      (exchange === "all" || exchange === listing) &&
      (sector === "all" || group === sector) &&
      `${symbol} ${name}`.toLowerCase().includes(query),
  );
  return (
    <>
      <PreviewTitle title={t("copy.markets")} />
      <Panel>
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_12rem_10rem] sm:items-end">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
            <Input
              aria-label={t("copy.search_markets")}
              className="pl-9"
              type="search"
              value={ui.q ?? ""}
              placeholder={t("copy.search_stocks_eg_apple")}
              onChange={(e) => update({ q: e.target.value, mkN: 20 })}
            />
          </div>
          <Choice
            label={t("copy.sector")}
            value={sector}
            values={[
              ["all", t("copy.all")],
              ["tech", t("copy.technology")],
              ["comm", t("copy.communication")],
              ["cons", t("copy.consumer")],
              ["fin", t("copy.financials")],
              ["health", t("copy.healthcare")],
              ["energy", t("copy.energy")],
            ]}
            onValueChange={(sec) => update({ sec, mkN: 20 })}
          />
          <Choice
            label={t("copy.exchange")}
            value={exchange}
            values={[
              ["all", t("copy.all")],
              ["NASDAQ", "NASDAQ"],
              ["NYSE", "NYSE"],
            ]}
            onValueChange={(exchange) => update({ exchange, mkN: 20 })}
          />
        </div>
        {filtered.length ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("copy.stock")}</TableHead>
                <TableHead>{t("copy.price")}</TableHead>
                <TableHead>24h</TableHead>
                <TableHead>Market cap</TableHead>
                <TableHead>7D</TableHead>
                <TableHead>{t("copy.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.slice(0, limit).map((stock) => {
                const change = (stock.usd / stock.previous - 1) * 100;
                return (
                  <TableRow key={stock.symbol}>
                    <TableCell>
                      <Button
                        className="gap-2 px-0 text-foreground"
                        variant="link"
                        onClick={() => go("stock", { sym: stock.symbol })}
                      >
                        <StockLogo symbol={stock.symbol} />
                        <span className="text-left">
                          <span className="block">{stock.name}</span>
                          <span className="block text-xs text-muted-foreground">
                            {stock.symbol} · {stock.exchange}
                          </span>
                        </span>
                      </Button>
                    </TableCell>
                    <TableCell className="font-mono">{rp(stock.usd * fx)}</TableCell>
                    <TableCell
                      className={
                        change >= 0 ? "font-mono text-success" : "font-mono text-destructive"
                      }
                    >
                      {number(change, 2)}%
                    </TableCell>
                    <TableCell className="font-mono">${number(stock.cap, 1)}B</TableCell>
                    <TableCell>
                      <SparklineSvg values={stock.prices} positive={change >= 0} />
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => go("stock", { sym: stock.symbol, side: "buy" })}
                        >
                          {t("copy.buy")}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => go("stock", { sym: stock.symbol, side: "sell" })}
                        >
                          {t("copy.sell")}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        ) : (
          <p className="py-8 text-center text-muted-foreground">
            {t("copy.no_results_for")} <strong>{ui.q}</strong>
          </p>
        )}
        {filtered.length > limit && (
          <Button variant="outline" onClick={() => update({ mkN: limit + 20 })}>
            {t("copy.load_more")} · {limit}/{filtered.length}
          </Button>
        )}
      </Panel>
    </>
  );
}

export function Compare({ ui, account, go, update }: ScreenProps) {
  const { t, rp, number } = useSimulationCopy();
  const symbol = ui.sym ?? "AAPL";
  const amount = ui.amt ?? 1_000_000;
  const offers = exampleOffers(amount, symbol, account.market);
  const order = ui.side === "buy";
  const active = offers.find(({ token }) => token === ui.token) ?? offers[0];
  const canReview = order && !!active?.available && amount <= account.idr && amount >= 50_000;
  return (
    <>
      <Button
        className="w-fit"
        variant="link"
        onClick={() => go("stock", { sym: symbol, amt: amount })}
      >
        {t("copy.back_to_stock_detail")}
      </Button>
      <PreviewTitle
        title={t("copy.why_this_token")}
        description={t("copy.compare_allin_share_prices_liquidity_and_each_issuers")}
      />
      <Panel>
        {!order && (
          <Amount
            label={t("copy.order_size")}
            value={amount}
            set={(amt) => update({ amt })}
            max={1_000_000_000}
            presets={[1e6, 5e7, 5e8].map((value) => ({ value, label: rp(value) }))}
          />
        )}
        {account.market && (
          <Alert variant="warning">
            <AlertDescription>
              {account.market === "weekend"
                ? t("copy.weekend_ondo_liquidity_is_thinner")
                : t("copy.us_market_closed_prices_and_spreads_follow_the")}
            </AlertDescription>
          </Alert>
        )}
        <Table>
          <TableHeader>
            <TableRow>
              {[
                "Token",
                t("copy.requirements"),
                t("copy.priceshare"),
                t("copy.you_get"),
                "Slippage",
                t("copy.reserve"),
              ].map((label) => (
                <TableHead key={label}>{label}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {offers.map((offer, index) => (
              <TableRow key={offer.token}>
                <TableCell>
                  {order ? (
                    <Button
                      variant={offer.token === active.token ? "secondary" : "outline"}
                      aria-pressed={offer.token === active.token}
                      disabled={!offer.available}
                      onClick={() => update({ token: offer.token })}
                    >
                      {offer.token}
                    </Button>
                  ) : (
                    <strong>{offer.token}</strong>
                  )}
                  <p className="mt-1 text-xs text-muted-foreground">{offer.issuer}</p>
                  {index === 0 && (
                    <Badge className="mt-1" variant="secondary">
                      {t("copy.best_price")}
                    </Badge>
                  )}
                </TableCell>
                <TableCell>
                  {offer.available ? t("copy.enough_liquidity") : t("copy.limited_liquidity")}
                </TableCell>
                <TableCell className="font-mono">{rp(offer.sharePrice)}</TableCell>
                <TableCell className="font-mono">{number(offer.shares)}</TableCell>
                <TableCell className="font-mono">{number(offer.slip * 100, 2)}%</TableCell>
                <TableCell>{offer.reserve}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {order && (
          <Button
            disabled={!canReview}
            onClick={() => go("review", { ...ui, token: active.token })}
          >
            {t("copy.review_estimate")}
          </Button>
        )}
      </Panel>
      <Panel title={t("copy.terms_by_issuer")}>
        {offers.map((offer) => (
          <div key={offer.token} className="grid gap-1 border-b border-border pb-2 text-sm">
            <b>{offer.issuer}</b>
            <p className="text-muted-foreground">
              {t("copy.reserve")} {offer.reserve} · {t("copy.dividends_are_reinvested")} ·{" "}
              {t("copy.no_voting_rights")}
            </p>
          </div>
        ))}
      </Panel>
      {!order && (
        <Panel title={t("copy.summary")}>
          <p>
            {active?.token} · {t("copy.estimated_price_per_share")} {rp(active?.sharePrice ?? 0)} (
            {number(fx, 0)} IDR/USD).
          </p>
        </Panel>
      )}
    </>
  );
}
