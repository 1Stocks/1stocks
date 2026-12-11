import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronDown } from "lucide-react";
import { DetailList, DetailRow } from "@/components/common/detail-list";
import { StockLogo } from "@/components/common/stock-logo";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { AssetAreaChart } from "@/features/home/components/total-assets-card/components/asset-area-chart";
import { demoStocks, exampleOffers, fx, getStock, positions } from "../../model/market";
import { nextTransaction } from "../../model/scenario-model";
import type { ScreenProps } from "../../model/simulation-types";
import { useSimulationCopy } from "../../model/use-simulation-copy";
import { Amount, Choice, Panel, PreviewTitle } from "@/components/common/product-controls";

const prices = [
  0.988, 0.982, 0.983, 0.989, 0.98, 0.975, 0.979, 0.99, 0.994, 0.99, 0.988, 0.984, 0.989, 1.004,
  1.009, 1.01, 1.012, 1.006, 1.011, 1.009, 1.001, 1.006, 1.002, 0.997, 0.999, 0.993, 1.002, 1,
];
const start = Date.UTC(2026, 10, 1);
const ranges = { "1H": 3600, "1M": 21600, "1B": 86400, "3B": 86400 * 3, "1T": 86400 * 12 };

export function StockTrading({
  account,
  ui,
  go,
  update,
  chart,
}: ScreenProps & { chart?: ReactNode }) {
  const { t, rp, usd, number } = useSimulationCopy();
  const stock = getStock(ui.sym);
  const { symbol, name } = stock;
  const price = stock.usd * fx;
  const sell = ui.side === "sell";
  const owned = positions(account).filter((p) => p.stock.symbol === symbol);
  const shares = owned.reduce((sum, p) => sum + p.shares, 0);
  const held = Math.max(0, shares - (account.earn.pos[symbol]?.sh ?? 0));
  const perShare = sell ? ui.smode !== "idr" : ui.bmode === "sh";
  const value = sell
    ? perShare
      ? (ui.sellSh ?? Math.round(held * 5000) / 10000)
      : (ui.sidr ?? 0)
    : perShare
      ? (ui.bsh ?? 0)
      : (ui.amt ?? 0);
  const amount = Math.round(perShare ? value * price : value);
  const desiredShares = perShare ? value : value / price;
  const warning =
    !sell && account.restricted
      ? t("copy.buying_is_unavailable")
      : !sell && amount > account.idr
        ? t("copy.insufficient_rupiah_balance")
        : !sell && amount > 0 && amount < 50_000
          ? t("copy.minimum_buy_is_rp50000")
          : sell && desiredShares > held + 0.00000001
            ? t("copy.more_than_you_own")
            : undefined;
  const period = ui.tf ?? "1B";
  const interval = ranges[period as keyof typeof ranges] ?? ranges["1B"];
  const samples = prices.map((factor, i) => {
    const value = (ui.cOff ? prices[prices.length - 1 - i] : factor) * stock.usd;
    return {
      time: new Date(start + (i * interval - (ui.cOff ?? 0) * interval) * 1000).toISOString(),
      valueIdr: value * fx,
      valueUsd: value,
    };
  });
  const stockHistory = account.txs.filter(
    (t) => ["buy", "sell"].includes(t.type) && (t.sym ?? "AAPL") === symbol,
  );
  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="flex min-w-0 items-start gap-3">
          <StockLogo symbol={symbol} className="mt-1 size-11" />
          <div className="grid min-w-0 gap-1">
            <div className="flex items-center gap-1">
              <h1 className="font-display text-2xl font-semibold tracking-tight">{name}</h1>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={t("copy.change_stock")}
                onClick={() => update({ pairOpen: true })}
              >
                <ChevronDown />
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
              <span>
                {symbol}/IDR · {t("copy.stock_token")}
              </span>
              {exampleOffers(1e6, symbol, null).map(({ token }) => (
                <Badge key={token} variant="outline" className="h-5 font-mono">
                  {token}
                </Badge>
              ))}
            </div>
          </div>
        </div>
        <div className="text-right">
          <p className="font-mono text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">
            {rp(price)}
          </p>
          <p className="flex justify-end gap-2 font-mono text-sm tabular-nums">
            <span className="text-muted-foreground">{usd(stock.usd)}</span>
            <span className={stock.usd >= stock.previous ? "text-success" : "text-destructive"}>
              {stock.usd >= stock.previous ? "+" : ""}
              {number((stock.usd / stock.previous - 1) * 100, 2)}%
            </span>
          </p>
        </div>
      </header>
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <div className="grid min-w-0 gap-4">
          {chart ?? (
            <Panel>
              <div className="flex flex-wrap justify-between gap-2">
                <div className="flex flex-wrap gap-1">
                  {Object.keys(ranges).map((tf) => (
                    <Button
                      key={tf}
                      size="xs"
                      variant={period === tf ? "secondary" : "ghost"}
                      aria-pressed={period === tf}
                      onClick={() => update({ tf, cOff: 0 })}
                    >
                      {tf}
                    </Button>
                  ))}
                </div>
                <div className="flex gap-1">
                  <Button
                    variant="outline"
                    size="icon-xs"
                    aria-label={t("copy.go_back_in_time")}
                    onClick={() => update({ cOff: ui.cOff ? 0 : 120 })}
                  >
                    <ArrowLeft />
                  </Button>
                  <Button
                    variant={ui.candle ? "secondary" : "outline"}
                    size="xs"
                    aria-pressed={Boolean(ui.candle)}
                    onClick={() => update({ candle: !ui.candle })}
                  >
                    {t("copy.candles")}
                  </Button>
                </div>
              </div>
              {ui.candle ? (
                <div
                  className="flex h-64 items-end gap-0.5 border-b border-border px-2"
                  role="img"
                  aria-label={t("copy.candlestick_chart")}
                >
                  {prices.map((factor, i) => {
                    const previous = prices[i - 1] ?? factor;
                    return (
                      <div key={i} className="relative h-full flex-1">
                        <span
                          className={cn(
                            "absolute left-1/2 w-1",
                            factor >= previous ? "bg-success" : "bg-destructive",
                          )}
                          style={{
                            bottom: `${(Math.min(factor, previous) - 0.965) * 1200}%`,
                            height: `${Math.max(2, Math.abs(factor - previous) * 1200)}%`,
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
              ) : (
                <AssetAreaChart data={samples} currency="USD" height={290} />
              )}
            </Panel>
          )}
          <Panel>
            <div className="flex flex-wrap gap-2">
              {[
                [t("copy.overview"), 0],
                [t("copy.about_token"), 2],
                ["Data", 1],
              ].map(([label, tab]) => (
                <Button
                  key={label}
                  size="sm"
                  variant={(ui.tab ?? 0) === tab ? "secondary" : "ghost"}
                  aria-pressed={(ui.tab ?? 0) === tab}
                  onClick={() => update({ tab: Number(tab) })}
                >
                  {label}
                </Button>
              ))}
            </div>
            <DetailList className="grid-cols-2">
              {ui.tab === 1 ? (
                <>
                  <DetailRow label={t("copy.exchange")} value={stock.exchange} />
                  <DetailRow label={t("copy.sector")} value={stock.sector} />
                  <DetailRow label={t("copy.closing_price")} value={usd(stock.previous)} mono />
                </>
              ) : ui.tab === 2 ? (
                <>
                  <DetailRow
                    label={t("copy.issuers")}
                    value={exampleOffers(1e6, symbol, null)
                      .map((o) => o.issuer)
                      .join(", ")}
                  />
                  <DetailRow label={t("copy.voting_rights")} value={t("copy.none")} />
                </>
              ) : (
                <>
                  <DetailRow label={t("copy.reference_price")} value={usd(stock.usd)} mono />
                  <DetailRow
                    label={t("copy.us_market_status")}
                    value={account.market ? t("copy.closed") : t("copy.open")}
                  />
                </>
              )}
            </DetailList>
          </Panel>
          <Panel>
            <div className="flex gap-2">
              {[
                ["hist", t("copy.trading_history")],
                ["hold", "Holdings"],
              ].map(([key, label]) => (
                <Button
                  key={key}
                  size="sm"
                  variant={(ui.bt ?? "hist") === key ? "secondary" : "ghost"}
                  aria-pressed={(ui.bt ?? "hist") === key}
                  onClick={() => update({ bt: key })}
                >
                  {label}
                </Button>
              ))}
            </div>
            {ui.bt === "hold" ? (
              owned.length ? (
                <DetailList>
                  {owned.map(({ token, shares, value }) => (
                    <DetailRow
                      key={token}
                      label={token}
                      value={`${number(shares)} · ${rp(value)}`}
                      mono
                    />
                  ))}
                </DetailList>
              ) : (
                <p>{t("copy.no_shares_yet")}</p>
              )
            ) : stockHistory.length ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Token</TableHead>
                    <TableHead>{t("copy.amount")}</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stockHistory.map((tx) => (
                    <TableRow key={tx.id} data-state={ui.flash === tx.id ? "selected" : undefined}>
                      <TableCell>{tx.token}</TableCell>
                      <TableCell className="font-mono">{number(tx.shares ?? 0)}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{tx.status}</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <p className="text-muted-foreground">{t("copy.no_transactions_yet")}</p>
            )}
          </Panel>
        </div>
        <Panel title="Trade">
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant={!sell ? "secondary" : "ghost"}
              aria-pressed={!sell}
              onClick={() => update({ side: "buy" })}
            >
              {t("copy.buy")}
            </Button>
            <Button
              variant={sell ? "secondary" : "ghost"}
              aria-pressed={sell}
              onClick={() => update({ side: "sell" })}
            >
              {t("copy.sell")}
            </Button>
          </div>
          {(account.market || ui.requote) && (
            <Alert variant="warning">
              <AlertDescription>
                {ui.requote
                  ? t("copy.the_price_moved_the_estimate_below_has_been")
                  : t("copy.us_markets_are_closed_spreads_may_be_wider")}
              </AlertDescription>
            </Alert>
          )}
          <DetailList>
            <DetailRow
              label={sell ? t("copy.owned") : t("copy.rupiah_balance")}
              value={sell ? number(held) : rp(account.idr)}
              mono
            />
          </DetailList>
          {sell && !held ? (
            <p className="text-muted-foreground">{t("copy.you_do_not_own_shares_to_sell")}</p>
          ) : (
            <>
              <Choice
                label={t("copy.unit")}
                value={perShare ? "sh" : "idr"}
                values={[
                  ["idr", "IDR"],
                  ["sh", t("copy.shares2")],
                ]}
                onValueChange={(unit) =>
                  update(
                    sell
                      ? { smode: unit, sidr: amount, sellSh: desiredShares }
                      : { bmode: unit, bsh: desiredShares, amt: amount },
                  )
                }
              />
              <Amount
                label={perShare ? t("copy.number_of_shares") : t("copy.amount_rupiah")}
                value={value}
                fractional={perShare}
                max={
                  sell
                    ? perShare
                      ? held
                      : held * price
                    : perShare
                      ? account.idr / price
                      : account.idr
                }
                set={(next) =>
                  update(
                    sell
                      ? perShare
                        ? { sellSh: next }
                        : { sidr: next }
                      : perShare
                        ? { bsh: next }
                        : { amt: next },
                  )
                }
                warning={warning}
                presets={
                  !sell && !perShare
                    ? [1e5, 5e5, 1e6].map((value) => ({ value, label: rp(value) }))
                    : []
                }
              />
              <DetailList>
                <DetailRow
                  label={t("copy.estimated_to_receive")}
                  value={
                    sell
                      ? rp(amount)
                      : `${number(exampleOffers(amount, symbol, account.market)[0]?.shares ?? 0)} ${t("copy.shares")}`
                  }
                  mono
                />
              </DetailList>
              <Button
                disabled={!!warning || !amount}
                variant={sell ? "destructive" : "default"}
                onClick={() =>
                  go(sell ? "review" : "compare", {
                    sym: symbol,
                    side: sell ? "sell" : "buy",
                    amt: amount,
                    sellSh: desiredShares,
                  })
                }
              >
                {t("copy.review_estimate")}
              </Button>
            </>
          )}
          {!chart && (
            <Button
              variant="outline"
              render={<Link href={`/stocks/${symbol.toLowerCase()}`} />}
              nativeButton={false}
            >
              {t("copy.open_app_trading")}
              <ArrowRight />
            </Button>
          )}
        </Panel>
      </div>
      <Dialog open={Boolean(ui.pairOpen)} onOpenChange={(pairOpen) => update({ pairOpen })}>
        <DialogContent>
          <DialogTitle>{t("copy.change_stock")}</DialogTitle>
          <Choice
            label={t("copy.stock")}
            value={symbol}
            values={demoStocks.map(({ symbol, name }) => [symbol, `${symbol} · ${name}`])}
            onValueChange={(sym) => go("stock", { sym })}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}

export function SimulatedOrder({ account, ui, screen, go, update }: ScreenProps) {
  const { t, rp, number } = useSimulationCopy();
  const symbol = ui.sym ?? "AAPL";
  const name = getStock(symbol).name;
  const amount = ui.amt ?? 0;
  const sell = ui.side === "sell";
  const offers = exampleOffers(amount, symbol, account.market);
  const quote = offers.find((o) => o.token === ui.token) ?? offers[0];
  const owns = positions(account).filter((p) => p.stock.symbol === symbol);
  const held = owns.reduce((sum, p) => sum + p.shares, 0) - (account.earn.pos[symbol]?.sh ?? 0);
  const shares = sell ? (ui.sellSh ?? 0) : (quote?.shares ?? 0);
  const [remaining, setRemaining] = useState(30);
  const quoteAt = ui.quoteAt ?? 0;
  useEffect(() => {
    if (screen !== "review" || !quoteAt) return;
    const id = window.setInterval(
      () => setRemaining(Math.max(0, Math.ceil((quoteAt + 30_000 - Date.now()) / 1000))),
      250,
    );
    return () => window.clearInterval(id);
  }, [quoteAt, screen]);
  function confirm() {
    if (!quoteAt || Date.now() >= quoteAt + 30_000 || !amount || !shares) return;
    if (
      sell
        ? shares > held + 0.00000001
        : account.restricted || amount > account.idr || !quote?.available || amount < 50_000
    )
      return;
    const hold = { ...account.hold };
    const costs = { ...account.costs };
    if (sell) {
      let remaining = shares;
      for (const position of owns) {
        const used = Math.min(position.shares, remaining);
        hold[position.token] = Math.max(
          0,
          position.amount - (used * position.amount) / position.shares,
        );
        remaining -= used;
      }
      costs[symbol] = Math.max(
        0,
        (costs[symbol] ?? 0) * (1 - shares / (held + (account.earn.pos[symbol]?.sh ?? 0))),
      );
    } else {
      const multiplier = quote.token === "AAPLon" ? 1.0041 : quote.token === "AAPLx" ? 1.0027 : 1;
      hold[quote.token] = (hold[quote.token] ?? 0) + shares / multiplier;
      costs[symbol] = (costs[symbol] ?? 0) + amount;
    }
    const tx = nextTransaction(account, {
      type: sell ? "sell" : "buy",
      status: "Berhasil",
      idr: amount,
      shares,
      sym: symbol,
      token: sell ? owns.map((p) => p.token).join(" + ") : quote.token,
    });
    go(
      "success",
      { ...ui, tx: tx.id },
      { hold, costs, idr: account.idr + (sell ? amount : -amount), txs: [tx, ...account.txs] },
    );
  }
  return (
    <div className="grid max-w-2xl gap-4">
      {screen === "review" ? (
        <>
          <Button
            className="w-fit"
            variant="link"
            onClick={() => go(sell ? "stock" : "compare", ui)}
          >
            <ArrowLeft />
            {t("copy.edit_order")}
          </Button>
          <PreviewTitle title={sell ? t("copy.confirm_sale") : t("copy.confirm_purchase")} />
          <Panel title={name}>
            <DetailList>
              <DetailRow
                label={sell ? t("copy.received") : t("copy.you_pay")}
                value={rp(amount)}
                mono
              />
              <DetailRow label={t("copy.number_of_shares")} value={number(shares)} mono />
              {!sell && (
                <DetailRow label={t("copy.issuer")} value={`${quote?.token} · ${quote?.issuer}`} />
              )}
            </DetailList>
            <p role="status" className="text-sm text-muted-foreground">
              {remaining
                ? `${t("copy.price_valid_for")} ${remaining} ${t("copy.seconds")}`
                : t("copy.price_expired")}
            </p>
            {remaining ? (
              <Button onClick={confirm}>
                {sell ? t("copy.confirm_sale") : t("copy.confirm_purchase")}
              </Button>
            ) : (
              <Button
                onClick={() => {
                  setRemaining(30);
                  update({ quoteAt: Date.now() });
                }}
              >
                {t("copy.refresh_price")}
              </Button>
            )}
          </Panel>
        </>
      ) : (
        <Panel
          title={
            <PreviewTitle
              title={sell ? t("copy.sale_successful") : t("copy.purchase_successful")}
            />
          }
        >
          <CheckCircle2 className="size-12 text-success" />
          <p>
            {name} · {number(shares)} {t("copy.shares")} · {rp(amount)}
          </p>
          <Button onClick={() => go("portfolio")}>{t("copy.view_portfolio")}</Button>
          <Button
            variant="outline"
            onClick={() => go("stock", { sym: symbol, bt: "hist", flash: ui.tx })}
          >
            {t("copy.back_to_stock")}
          </Button>
        </Panel>
      )}
    </div>
  );
}
