import { CheckCircle2, Clock3, Sprout } from "lucide-react";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { StockLogo } from "@/components/common/stock-logo";
import { DetailList, DetailRow } from "@/components/common/detail-list";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { AssetAreaChart } from "@/features/home/components/total-assets-card/components/asset-area-chart";
import { demoStocks, fx, getStock, positions } from "../../model/market";
import { nextTransaction } from "../../model/scenario-model";
import type { ScreenProps } from "../../model/simulation-types";
import { useSimulationCopy } from "../../model/use-simulation-copy";
import { Amount, Choice, Panel, PreviewTitle } from "@/components/common/product-controls";
import styles from "../../simulation.module.css";

export function Earn({ account, ui, go, update }: ScreenProps) {
  const { t, rp, number } = useSimulationCopy();
  const product = useTranslations("product");
  const [accept, setAccept] = useState(false);
  const own = positions(account);
  const stock = getStock(ui.esym ?? own[0]?.stock.symbol);
  const price = stock.usd * fx;
  const existing = Object.entries(account.earn.pos).filter(([, pos]) => pos.sh > 0);
  const current = account.earn.pos[stock.symbol] ?? { sh: 0, earned: 0, pending: null };
  const held = own
    .filter((p) => p.stock.symbol === stock.symbol)
    .reduce((sum, p) => sum + p.shares, 0);
  const available = Math.max(0, held - current.sh);
  const out = ui.emode === "out";
  const maximum = out ? current.sh : available;
  const amount = ui.eamt ?? 0;
  const base = 0.09;
  const incentive = 2.2;
  const apy = account.earnInc ? base + incentive : base;
  const apyLabel = `${number(apy, 2)}% APY`;
  const total = existing.reduce(
    (sum, [symbol, pos]) => sum + pos.sh * getStock(symbol).usd * fx,
    0,
  );
  const accrued = existing.reduce(
    (sum, [symbol, pos]) => sum + pos.earned * getStock(symbol).usd * fx,
    0,
  );
  const query = (ui.eq ?? "").toLowerCase();
  const visible = demoStocks.filter(({ symbol, name }) =>
    `${symbol} ${name}`.toLowerCase().includes(query),
  );
  const canConfirm = amount >= 0.0001 && amount <= maximum && !(out && current.pending);
  const projected = Array.from({ length: 13 }, (_, index) => {
    const time = new Date(Date.UTC(2026, 11 + index, 1)).toISOString();
    const value = (total || Math.max(available, 0.01) * price) * (1 + apy / 100) ** (index / 12);
    return { time, valueIdr: value, valueUsd: value / fx };
  });
  function apply() {
    if (!canConfirm || (!out && !accept)) return;
    const sh = Math.round((current.sh + (out ? -amount : amount)) * 1e8) / 1e8;
    const tx = nextTransaction(account, {
      type: out ? "earn_out" : "earn_in",
      status: "Berhasil",
      shares: amount,
      sym: stock.symbol,
    });
    go(
      "earn",
      { ...ui, econf: "done" },
      {
        earn: {
          auto: out ? account.earn.auto : (ui.eauto ?? account.earn.auto),
          pos: { ...account.earn.pos, [stock.symbol]: { ...current, sh } },
        },
        txs: [tx, ...account.txs],
      },
    );
  }

  return (
    <>
      <PreviewTitle title="Earn" description={t("copy.lend_the_stocks_you_own_and_earn_returns")} />
      {!account.earnInc && (
        <Alert variant="warning">
          <Clock3 />
          <AlertDescription>
            {t("copy.the_partner_incentive_has_ended")} APY {number(apy, 2)}%
          </AlertDescription>
        </Alert>
      )}
      {existing
        .filter(([, p]) => p.pending)
        .map(([symbol, p]) => (
          <Alert key={symbol} variant="info">
            <Clock3 />
            <AlertDescription>
              {t("copy.withdrawal_is_processing")} {number(p.pending ?? 0)} {symbol}
            </AlertDescription>
          </Alert>
        ))}
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <div className="grid min-w-0 gap-4">
          <Panel className={styles.glow}>
            <p className="text-eyebrow text-muted-foreground">{t("copy.earn_balance")}</p>
            <div className="grid gap-1">
              <p className="text-big-num tabular-nums">{rp(total)}</p>
              <p className="text-sm text-muted-foreground">
                {existing.length
                  ? product("earnPositionsCount", { count: existing.length })
                  : product("earnNoPositions")}
              </p>
            </div>
            <DetailList className="grid-cols-2 sm:grid-cols-3">
              <DetailRow label={t("copy.accrued_returns")} value={rp(accrued)} mono />
              <DetailRow
                label={t("copy.current_apy")}
                value={<span className="text-success">{apyLabel}</span>}
                mono
              />
              <DetailRow
                label={t("copy.available_to_add")}
                value={new Set(own.map(({ stock }) => stock.symbol)).size}
                mono
              />
            </DetailList>
            {account.earnInc && (
              <p className="text-xs text-muted-foreground">
                {product("earnBaseAndIncentive", {
                  base: number(base, 2),
                  incentive: number(incentive, 2),
                })}
              </p>
            )}
            {account.earn.auto && <Badge variant="secondary">{t("copy.autoinvest_on")}</Badge>}
          </Panel>
          {!!existing.length && (
            <Panel title={t("copy.earn_positions")}>
              {existing.map(([symbol, pos]) => (
                <Button
                  key={symbol}
                  variant="ghost"
                  className="justify-between"
                  onClick={() => update({ esym: symbol, eamt: 0 })}
                >
                  {getStock(symbol).name}
                  <span className="font-mono">
                    {number(pos.sh)} {symbol}
                  </span>
                </Button>
              ))}
            </Panel>
          )}
          <Panel
            title={t("copy.12month_projection")}
            description={product("earnProjectionApy", { apy: number(apy, 2) })}
          >
            <AssetAreaChart data={projected} currency="IDR" height={170} />
          </Panel>
          <Panel title={t("copy.how_earn_works")}>
            <ol className="grid list-decimal gap-2 pl-5 text-sm text-muted-foreground">
              <li>{t("copy.choose_a_stock_and_amount")}</li>
              <li>{t("copy.shares_are_lent_to_a_partner")}</li>
              <li>{t("copy.receive_returns_in_the_same_stock")}</li>
            </ol>
            <Button variant="link" className="justify-start" onClick={() => go("help")}>
              {t("copy.read_earn_faq")}
            </Button>
          </Panel>
        </div>
        <div className="grid gap-4">
          <Panel title={out ? t("copy.withdraw_from_earn") : t("copy.add_to_earn")}>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant={!out ? "secondary" : "ghost"}
                aria-pressed={!out}
                onClick={() => update({ emode: "in", eamt: 0 })}
              >
                {t("copy.add")}
              </Button>
              <Button
                aria-pressed={out}
                variant={out ? "secondary" : "ghost"}
                onClick={() => update({ emode: "out", eamt: 0 })}
              >
                {t("copy.withdraw")}
              </Button>
            </div>
            <Choice
              label={t("copy.choose_stock")}
              value={stock.symbol}
              values={demoStocks
                .filter(
                  (item) =>
                    item.symbol === stock.symbol ||
                    own.some((holding) => holding.stock.symbol === item.symbol),
                )
                .map((item) => [item.symbol, item.name])}
              onValueChange={(esym) => update({ esym, eamt: 0 })}
            />
            <DetailList>
              <DetailRow
                label={t("copy.available")}
                value={`${number(maximum)} ${stock.symbol}`}
                mono
              />
            </DetailList>
            {!maximum ? (
              <p className="text-sm text-muted-foreground">{t("copy.no_shares_are_available")}</p>
            ) : (
              <Amount
                label={t("copy.number_of_shares")}
                value={amount}
                max={maximum}
                fractional
                set={(eamt) => update({ eamt })}
                warning={amount > maximum ? t("copy.more_than_you_own") : undefined}
              />
            )}
            {!out && amount > 0 && (
              <DetailList>
                <DetailRow
                  label={t("copy.estimated_annual_return")}
                  value={`${number((amount * apy) / 100, 8)} ${stock.symbol}`}
                  mono
                />
              </DetailList>
            )}
            <Button
              disabled={!canConfirm}
              onClick={() => {
                setAccept(false);
                update({ econf: "confirm" });
              }}
            >
              {t("copy.review_estimate")}
            </Button>
          </Panel>
          <Panel title={product("stocksEligible")}>
            <Input
              aria-label={t("copy.search_stocks")}
              type="search"
              value={ui.eq ?? ""}
              onChange={(e) => update({ eq: e.target.value })}
            />
            <div className="grid max-h-72 gap-1 overflow-auto">
              {visible.map((item) => (
                <Button
                  className="h-11 justify-between px-2"
                  key={item.symbol}
                  variant={stock.symbol === item.symbol ? "secondary" : "ghost"}
                  onClick={() => update({ esym: item.symbol, eamt: 0 })}
                >
                  <span className="flex min-w-0 items-center gap-2 text-left">
                    <StockLogo symbol={item.symbol} className="size-7" />
                    <span className="min-w-0">
                      <span className="block truncate">{item.name}</span>
                      <span className="block text-[10px] text-muted-foreground">{item.symbol}</span>
                    </span>
                  </span>
                  <span className="shrink-0 font-mono text-xs text-success">{apyLabel}</span>
                </Button>
              ))}
              {!visible.length && <p>{t("copy.no_matching_stocks")}</p>}
            </div>
          </Panel>
        </div>
      </div>
      <Dialog
        open={Boolean(ui.econf)}
        onOpenChange={(open) => {
          if (!open) {
            setAccept(false);
            update({ econf: undefined });
          }
        }}
      >
        <DialogContent>
          <DialogTitle>
            {ui.econf === "done"
              ? out
                ? t("copy.withdrawal_successful")
                : t("copy.shares_added_successfully")
              : out
                ? t("copy.confirm_withdrawal")
                : t("copy.confirm_deposit")}
          </DialogTitle>
          <DialogDescription>
            {number(amount)} {stock.symbol}
          </DialogDescription>
          {ui.econf === "done" ? (
            <>
              <CheckCircle2 className="size-8 text-success" />
              <Button onClick={() => update({ econf: undefined, eamt: 0 })}>
                {t("copy.done")}
              </Button>
            </>
          ) : (
            <>
              {!out && (
                <>
                  <FieldLabel className="font-normal">
                    <Checkbox
                      checked={ui.eauto ?? account.earn.auto}
                      onCheckedChange={(eauto) => update({ eauto })}
                    />
                    Auto-invest
                  </FieldLabel>
                  <FieldLabel className="items-start font-normal">
                    <Checkbox checked={accept} onCheckedChange={setAccept} />{" "}
                    {t("copy.i_understand_the_risks_and_that_apy_may")}
                  </FieldLabel>
                </>
              )}
              <Button disabled={!canConfirm || (!out && !accept)} onClick={apply}>
                <Sprout />
                {t("copy.confirm")}
              </Button>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
