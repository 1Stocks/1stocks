import { useTranslations } from "next-intl";
import { StockLogo } from "@/components/common/stock-logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { demoPriceTicker } from "../../../../model/market";
import { useSimulationCopy } from "../../../../model/use-simulation-copy";

export function SimulationTicker({ select }: { select: (symbol: string) => void }) {
  const t = useTranslations("navigation");
  const { number, usd } = useSimulationCopy();
  return (
    <div
      role="region"
      aria-label={t("stockTicker")}
      className="ticker-marquee-group no-scrollbar overflow-x-auto border-b border-border"
    >
      <div className="animate-ticker-marquee flex w-max">
        {[false, true].map((duplicate) => (
          <div
            key={String(duplicate)}
            aria-hidden={duplicate || undefined}
            className={cn("flex shrink-0 gap-2 px-3 py-1", duplicate && "motion-reduce:hidden")}
          >
            {demoPriceTicker.map((item) => {
              const change = (item.usd / item.previous - 1) * 100;
              return (
                <Button
                  key={item.symbol}
                  size="xs"
                  variant="ghost"
                  tabIndex={duplicate ? -1 : undefined}
                  onClick={() => select(item.symbol)}
                >
                  <StockLogo symbol={item.symbol} className="size-4" />
                  <span className="text-foreground">{item.symbol}</span>
                  <span
                    className={cn("font-mono", change >= 0 ? "text-success" : "text-destructive")}
                  >
                    {usd(item.usd)} {change >= 0 ? "+" : ""}
                    {number(change, 2)}%
                  </span>
                </Button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
