import { Clock3, Sprout, Wallet } from "lucide-react";
import { SparklineSvg } from "@/components/common/sparkline-svg";
import { StockLogo } from "@/components/common/stock-logo";
import { DetailList, DetailRow } from "@/components/common/detail-list";
import { validateCustomDateRange } from "@/components/common/date-range-picker";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Field, FieldLabel } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AssetAreaChart } from "@/features/home/components/total-assets-card/components/asset-area-chart";
import { demoStocks, fx, getStock, positions } from "../../model/market";
import type { ScreenProps } from "../../model/simulation-types";
import { useSimulationCopy } from "../../model/use-simulation-copy";
import { Choice, Panel, PreviewTitle } from "@/components/common/product-controls";
import styles from "../../simulation.module.css";

const topMoves = demoStocks
  .filter(({ symbol }) => symbol !== "AAPL")
  .sort((a, b) => Math.abs(b.usd / b.previous - 1) - Math.abs(a.usd / a.previous - 1))
  .slice(0, 4);
const variations = [
  0.5, 0.2, 0.35, 0.9, 0.72, 0.65, 0.8, 0.44, 0.37, 0.56, 0.61, 0.34, 0.68, 0.94, 0.72, 0.7, 0.56,
  0.34, 0.45, 0.3, 0.48, 0.54, 0.39, 0.63, 0.57, 0.78, 0.62, 0.31, 0.4, 0.22, 0.5,
];
const endTime = Date.UTC(2026, 11, 4) / 1000;

export function AccountOverview({ account, ui, screen, go, update }: ScreenProps) {
  const { rp, usd, number, t } = useSimulationCopy();
  const portfolio = screen === "portfolio";
  const holdings = positions(account);
  const names = new Set(holdings.map(({ stock }) => stock.symbol));
  const sum = holdings.reduce((value, holding) => value + holding.value, 0);
  const total = account.idr + sum;
  const cost = Object.values(account.costs).reduce((value, item) => value + item, 0);
  const returnIdr = sum - cost;
  const currency = account.cur === "USD" ? "USD" : "IDR";
  const shown = (value: number) =>
    account.hideBal ? "••••••" : currency === "USD" ? usd(value / fx) : rp(value);
  const range = ui.atf ?? "1m";
  const ranges = [
    ["24h", t("copy.24_hours")],
    ["1w", t("copy.1_week")],
    ["1m", t("copy.1_month")],
    ["all", t("copy.all")],
    ["custom", t("copy.custom_range")],
  ] as const;
  const days = range === "24h" ? 1 : range === "1w" ? 7 : range === "all" ? 90 : 30;
  const data = variations.map((level, index) => {
    const value = Math.max(
      0,
      total - sum * 0.025 * (level - 0.5) + (index === variations.length - 1 ? 0 : days * 10),
    );
    return {
      time: new Date(
        (endTime - Math.round((variations.length - index) * ((86400 * days) / variations.length))) *
          1000,
      ).toISOString(),
      valueIdr: value,
      valueUsd: value / fx,
    };
  });
  const apple = getStock();
  return (
    <>
      <PreviewTitle
        title={
          portfolio
            ? t("copy.portfolio")
            : `${t("copy.hi")} ${account.user?.name.split(" ")[0] ?? t("copy.investor")}`
        }
      />
      {!portfolio && account.market && (
        <Alert variant="warning">
          <Clock3 />
          <AlertDescription>
            {account.market === "weekend"
              ? t("copy.weekend_us_markets_are_closed_and_spreads_are")
              : t("copy.us_markets_are_closed_but_trading_is_available")}
          </AlertDescription>
        </Alert>
      )}
      <div className="grid items-stretch gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Panel className={styles.glow}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-eyebrow text-muted-foreground">{t("copy.total_assets")}</p>
              {ui.loading ? (
                <Skeleton className="my-2 h-10 w-40" />
              ) : (
                <p className="text-big-num tabular-nums">{shown(total)}</p>
              )}
              {cost > 0 && (
                <p
                  className={
                    returnIdr >= 0
                      ? "font-mono text-sm text-success"
                      : "font-mono text-sm text-destructive"
                  }
                >
                  {returnIdr >= 0 ? "+" : "−"}
                  {shown(Math.abs(returnIdr))} ({number((returnIdr / cost) * 100, 2)}%)
                </p>
              )}
            </div>
            {!!holdings.length && (
              <Choice
                className="w-36 shrink-0"
                label={t("copy.total_assets_period")}
                value={range}
                values={ranges}
                onValueChange={(atf) =>
                  update({ atf, rangeOpen: atf === "custom", rangeErr: undefined })
                }
              />
            )}
          </div>
          {!total ? (
            <div className="grid justify-items-center gap-4 py-12 text-center">
              <Wallet className="size-8 text-primary" />
              <h2 className="font-display text-lg font-semibold">
                {portfolio ? t("copy.no_stocks_yet") : t("copy.get_started_in_2_steps")}
              </h2>
              <p className="text-sm text-muted-foreground">
                {t("copy.deposit_rupiah_and_buy_your_first_stock")}
              </p>
              {!portfolio && <Button onClick={() => go("deposit")}>{t("copy.deposit_now")}</Button>}
            </div>
          ) : ui.loading ? (
            <Skeleton className="h-60 w-full" />
          ) : (
            <AssetAreaChart
              data={data}
              currency={currency}
              isProfit={returnIdr >= 0}
              height={245}
            />
          )}
          {range === "custom" && !ui.rangeOpen && ui.from && ui.to && (
            <p className="font-mono text-xs text-muted-foreground">
              {ui.from} – {ui.to}
            </p>
          )}
          <DetailList className="grid-cols-2 sm:grid-cols-3">
            <DetailRow label={t("copy.rupiah_balance")} value={shown(account.idr)} mono />
            <DetailRow label={t("copy.stock_value")} value={shown(sum)} mono />
            <DetailRow label={t("copy.stocks_held")} value={names.size} mono />
          </DetailList>
        </Panel>
        <div className="grid min-w-0 content-start gap-4">
          {portfolio ? (
            <Panel title={t("copy.asset_allocation")}>
              {holdings.length ? (
                holdings.map(({ stock, token, value }) => (
                  <div key={token} className="grid gap-1 text-sm">
                    <p className="flex justify-between">
                      <span>
                        {stock.name} · {token}
                      </span>
                      <span className="font-mono">{number((sum ? value / sum : 0) * 100, 1)}%</span>
                    </p>
                    <div className="h-1.5 rounded-full bg-secondary">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${sum ? (100 * value) / sum : 0}%` }}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground">{t("copy.no_stocks_yet")}</p>
              )}
            </Panel>
          ) : (
            <>
              <Panel
                title={
                  <span className="flex items-center gap-3">
                    <StockLogo symbol="AAPL" src="/landing/goldify/brands/apple.svg" />
                    {apple.name}
                  </span>
                }
                description={t("copy.aapl_stock_token")}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-mono text-2xl">{shown(apple.usd * fx)}</p>
                  <SparklineSvg values={apple.prices} positive={apple.usd >= apple.previous} />
                </div>
                <Button onClick={() => go("stock", { sym: "AAPL" })}>
                  {t("copy.buy_or_sell")}
                </Button>
              </Panel>
              <Panel title={t("copy.markets_today")}>
                {topMoves.map((stock) => (
                  <Button
                    key={stock.symbol}
                    variant="ghost"
                    className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] justify-items-start gap-2 px-0"
                    onClick={() => go("stock", { sym: stock.symbol })}
                  >
                    <StockLogo symbol={stock.symbol} />
                    <span className="min-w-0 truncate">{stock.name}</span>
                    <Badge variant="secondary" className="font-mono">
                      {number((stock.usd / stock.previous - 1) * 100, 2)}%
                    </Badge>
                  </Button>
                ))}
                <Button variant="link" className="justify-start px-0" onClick={() => go("markets")}>
                  {t("copy.see_all")}
                </Button>
              </Panel>
              {holdings.length > 0 && (
                <Panel title="Earn">
                  <Button variant="outline" onClick={() => go("earn")}>
                    <Sprout />
                    {t("copy.start_earn")}
                  </Button>
                </Panel>
              )}
            </>
          )}
        </div>
      </div>
      {portfolio && (
        <Panel title={t("copy.stock_holdings")}>
          {holdings.length ? (
            <Table>
              <TableHeader>
                <TableRow>
                  {[t("copy.stock"), t("copy.token"), t("copy.amount"), t("copy.idrx_value")].map(
                    (label) => (
                      <TableHead key={label}>{label}</TableHead>
                    ),
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {holdings.map(({ stock, token, amount, value }) => (
                  <TableRow key={token}>
                    <TableCell>
                      <Button variant="link" onClick={() => go("stock", { sym: stock.symbol })}>
                        {stock.name}
                      </Button>
                    </TableCell>
                    <TableCell>{token}</TableCell>
                    <TableCell className="font-mono">{number(amount)}</TableCell>
                    <TableCell className="font-mono">{number(value, 2)} IDRX</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="grid justify-items-start gap-3">
              <p className="text-muted-foreground">{t("copy.no_stocks_yet")}</p>
              <Button onClick={() => go("markets")}>{t("copy.explore_markets")}</Button>
            </div>
          )}
        </Panel>
      )}
      <Dialog
        open={Boolean(ui.rangeOpen)}
        onOpenChange={(rangeOpen) =>
          update({ rangeOpen, atf: rangeOpen || (ui.from && ui.to) ? "custom" : "1m" })
        }
      >
        <DialogContent>
          <DialogTitle>{t("copy.select_a_date_range")}</DialogTitle>
          <Field>
            <FieldLabel htmlFor="sim-from">{t("copy.start_date")}</FieldLabel>
            <Input
              id="sim-from"
              type="date"
              value={ui.from ?? ""}
              onChange={(e) => update({ from: e.target.value, rangeErr: undefined })}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="sim-to">{t("copy.end_date")}</FieldLabel>
            <Input
              id="sim-to"
              type="date"
              value={ui.to ?? ""}
              onChange={(e) => update({ to: e.target.value, rangeErr: undefined })}
            />
          </Field>
          {ui.rangeErr && (
            <p role="alert" className="text-warning">
              {t("invalidRange")}
            </p>
          )}
          <Button
            onClick={() => {
              const error = validateCustomDateRange(ui.from ?? "", ui.to ?? "");
              update(
                error.valid ? { rangeOpen: false, rangeErr: undefined } : { rangeErr: error.error },
              );
            }}
          >
            {t("copy.apply")}
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
