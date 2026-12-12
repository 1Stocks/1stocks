import { useState } from "react";
import { useTranslations } from "next-intl";
import { StockLogo } from "@/components/common/stock-logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { EARN_APY } from "../../earn.constants";
import type { EarnPageState } from "../../use-earn";

export function EarnStockList({
  earn,
  onSelect,
}: {
  earn: EarnPageState;
  onSelect: (symbol: string) => void;
}) {
  const t = useTranslations("earn");
  const [query, setQuery] = useState("");
  const { entries, percent, selected } = earn;
  const apy = percent(EARN_APY);
  const search = query.trim().toLowerCase();
  const items = entries
    .filter(({ symbol, name }) => `${symbol} ${name}`.toLowerCase().includes(search))
    .sort(
      (a, b) =>
        Number(b.holding > 0) - Number(a.holding > 0) ||
        Number(b.deposited > 0) - Number(a.deposited > 0),
    );

  return (
    <section className="grid min-w-0 gap-3 rounded-[14px] border border-border bg-card p-[18px]">
      <div className="flex items-center justify-between gap-2">
        <h2 className="min-w-0 font-serif text-2xl leading-none">{t("eligible")}</h2>
        <Badge variant="positive" className="h-[23px] rounded-md px-2">
          {t("allStocks", { count: entries.length })}
        </Badge>
      </div>
      <Input
        type="search"
        aria-label={t("search")}
        placeholder={t("search")}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <div className="-mx-1.5 max-h-[380px] divide-y divide-border overflow-y-auto px-1.5">
        {items.map((stock) => (
          <Button
            key={stock.symbol}
            type="button"
            variant="ghost"
            aria-pressed={stock.symbol === selected.symbol}
            onClick={() => onSelect(stock.symbol)}
            className={cn(
              "flex min-h-[56px] w-full cursor-pointer items-center justify-between gap-2.5 rounded-lg px-1.5 py-2 text-left text-sm hover:bg-secondary focus-visible:-outline-offset-2 focus-visible:outline-primary",
              stock.symbol === selected.symbol && "bg-success/7",
            )}
          >
            <span className="flex min-w-0 items-center gap-2">
              <StockLogo symbol={stock.symbol} size={28} className="size-7" />
              <span className="grid min-w-0">
                <span className="truncate font-medium text-foreground">{stock.name}</span>
                <span className="text-xs text-muted-foreground">{stock.symbol}</span>
              </span>
            </span>
            <span className="flex shrink-0 items-center gap-2">
              {stock.deposited > 0 ? (
                <Badge variant="positive" className="h-[23px] rounded-md px-2">
                  {t("inEarnBadge")}
                </Badge>
              ) : (
                stock.holding > 0 && (
                  <Badge variant="outline" className="h-[23px] rounded-md px-2">
                    {t("owned")}
                  </Badge>
                )
              )}
              <span className="font-mono text-success">{apy}</span>
            </span>
          </Button>
        ))}
        {items.length === 0 && (
          <p role="status" className="text-sm text-muted-foreground">
            {t("noStocks")}
          </p>
        )}
      </div>
    </section>
  );
}
