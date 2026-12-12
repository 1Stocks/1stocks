import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { StockLogo } from "@/components/common/stock-logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";
import { AssetAreaChart } from "@/features/home/components/total-assets-card/components/asset-area-chart";
import {
  EARN_APY,
  EARN_BASE_APY,
  EARN_DEMO_FX,
  EARN_INCENTIVE_APY,
  MIN_EARN_UNITS,
  SHARE_UNITS,
} from "../../earn.constants";
import { earnProjection } from "../../model/earn-ledger";
import type { EarnPageState } from "../../use-earn";

export function EarnOverview({
  earn,
  onSelect,
}: {
  earn: EarnPageState;
  onSelect: (symbol: string) => void;
}) {
  const t = useTranslations("earn");
  const isMobile = useIsMobile();
  const { autoInvest, choices, currency, money, number, percent, positions, selected, total } =
    earn;
  const base = total || Math.max(selected.available / SHARE_UNITS, 0.01) * selected.price;
  const projection = useMemo(
    () =>
      Array.from({ length: 13 }, (_, month) => {
        const value = earnProjection(base, month, autoInvest);
        return {
          time: new Date(Date.UTC(2026, month, 1)).toISOString(),
          valueIdr: value,
          valueUsd: value / EARN_DEMO_FX,
        };
      }),
    [autoInvest, base],
  );

  return (
    <>
      <section
        className="grid gap-3 rounded-[14px] border border-border bg-card bg-(image:--product-glow) p-[18px]"
        aria-label={t("balance")}
      >
        <div>
          <h2 className="text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
            {t("balance")}
          </h2>
          <p className="font-serif text-[38px] leading-[1.25] tabular-nums">{money(total)}</p>
          <p className="text-[13.5px] text-muted-foreground">
            {t("positionCount", { count: positions.length })}
          </p>
        </div>
        <dl className="grid gap-3 min-[961px]:grid-cols-3">
          <div>
            <dt className="text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
              {t("returns")}
            </dt>
            <dd className="font-mono text-[17px] text-success">+{money(earn.returns)}</dd>
            <dd className="text-xs text-muted-foreground">{t("returnsAll")}</dd>
          </div>
          <div>
            <dt className="text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
              {t("currentApy")}
            </dt>
            <dd className="font-mono text-[17px]">{percent(EARN_APY)}</dd>
            <dd className="text-xs text-muted-foreground">
              {t("baseIncentive", {
                base: percent(EARN_BASE_APY),
                bonus: percent(EARN_INCENTIVE_APY),
              })}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
              {t("ready")}
            </dt>
            <dd className="font-mono text-[17px]">
              {t("stockCount", {
                count: choices.filter((p) => p.available >= MIN_EARN_UNITS).length,
              })}
            </dd>
            <dd className="text-xs text-muted-foreground">{t("fromPortfolio")}</dd>
          </div>
        </dl>
        {autoInvest && (
          <div className="flex flex-wrap items-center gap-2 border-t border-border pt-2.5">
            <Badge variant="positive">{t("autoInvestOn")}</Badge>
            <span className="text-xs text-muted-foreground">{t("autoInvestHint")}</span>
          </div>
        )}
      </section>
      {positions.length > 0 && (
        <section className="grid min-w-0 gap-3 rounded-[14px] border border-border bg-card p-[18px]">
          <div className="flex flex-wrap items-center justify-between gap-x-3">
            <h2 className="font-serif text-2xl">{t("positions")}</h2>
            <p className="text-xs text-muted-foreground">{t("returnsInShares")}</p>
          </div>
          <div className="grid gap-1">
            {positions.map((stock) => (
              <Button
                key={stock.symbol}
                type="button"
                variant="ghost"
                aria-pressed={stock.symbol === selected.symbol}
                onClick={() => onSelect(stock.symbol)}
                className={cn(
                  "grid h-auto w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2.5 rounded-xl border border-transparent px-2.5 py-2 text-left text-sm font-normal text-foreground hover:bg-secondary focus-visible:outline-2 focus-visible:outline-primary",
                  stock.symbol === selected.symbol && "border-success/45 bg-success/6",
                )}
              >
                <StockLogo symbol={stock.symbol} size={30} className="size-[30px]" />
                <span className="grid min-w-0">
                  <span className="truncate font-medium text-foreground">{stock.name}</span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {number(stock.deposited / SHARE_UNITS)} {stock.symbol}
                  </span>
                </span>
                <span className="grid text-right font-mono">
                  <span>{money((stock.deposited / SHARE_UNITS) * stock.price)}</span>
                  <span className="text-xs text-success">
                    +{number(stock.returns / SHARE_UNITS, 8)}
                  </span>
                </span>
              </Button>
            ))}
          </div>
        </section>
      )}
      <section className="grid min-w-0 gap-3 rounded-[14px] border border-border bg-card p-[18px]">
        <div className="flex flex-wrap items-center justify-between gap-x-3">
          <h2 className="font-serif text-2xl">{t("projection")}</h2>
          <p className="text-xs text-muted-foreground">
            {t("projectionNote", { apy: percent(EARN_APY) })}
          </p>
        </div>
        <div
          role="img"
          aria-label={t("projectionRange", {
            start: money(base),
            end: money(earnProjection(base, 12, autoInvest)),
          })}
        >
          <AssetAreaChart
            key={isMobile ? "mobile" : "desktop"}
            data={projection}
            currency={currency}
            height={isMobile ? 86 : 170}
          />
        </div>
      </section>
    </>
  );
}
