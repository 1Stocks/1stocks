"use client";

import { ExchangeLogo } from "@/components/common/exchange-logo";
import {
  Building2,
  Cpu,
  Factory,
  Globe,
  HeartPulse,
  LayoutGrid,
  MessageSquare,
  ShoppingBag,
  Zap,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { MarketCategory, MarketExchange } from "@/types/markets.types";

const CATEGORIES: readonly {
  id: MarketCategory;
  icon: typeof LayoutGrid;
}[] = [
  { id: "all", icon: LayoutGrid },
  { id: "tech", icon: Cpu },
  { id: "communication", icon: MessageSquare },
  { id: "consumer", icon: ShoppingBag },
  { id: "finance", icon: Building2 },
  { id: "health", icon: HeartPulse },
  { id: "energy", icon: Zap },
  { id: "industry", icon: Factory },
  { id: "other", icon: LayoutGrid },
];

const EXCHANGES: readonly MarketExchange[] = ["all", "NASDAQ", "NYSE"];

export function MarketFilters({
  category,
  onCategoryChange,
  exchange,
  onExchangeChange,
  countsByCategory,
}: {
  category: MarketCategory;
  onCategoryChange: (category: MarketCategory) => void;
  exchange: MarketExchange;
  onExchangeChange: (exchange: MarketExchange) => void;
  countsByCategory: Record<MarketCategory, number>;
}) {
  const t = useTranslations("markets");

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div
        className="flex flex-wrap items-center gap-2 lg:gap-1.5"
        role="tablist"
        aria-label={t("categoriesLabel")}
      >
        {CATEGORIES.filter(
          ({ id }) => id !== "other" || countsByCategory.other > 0 || category === "other",
        ).map(({ id, icon: Icon }) => {
          const active = category === id;
          return (
            <Button
              key={id}
              type="button"
              role="tab"
              variant="outline"
              size="sm"
              shape="pill"
              aria-selected={active}
              onClick={() => onCategoryChange(id)}
              className={cn(
                "h-auto gap-1.5 px-3 py-1.5 text-xs font-medium lg:px-2.5",
                active
                  ? "border-primary/70 bg-primary/10 text-foreground"
                  : "border-border bg-card/70 text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className={cn("size-3.5", active ? "text-primary" : "")} />
              <span>{t(`categories.${id}`)}</span>
              <span className="text-[11px] text-muted-foreground tabular-nums">
                {countsByCategory[id]}
              </span>
            </Button>
          );
        })}
      </div>

      <div
        className="inline-flex items-center rounded-full border border-border bg-card/70 p-0.5"
        role="group"
        aria-label={t("exchangesLabel")}
      >
        {EXCHANGES.map((ex) => {
          const active = exchange === ex;
          return (
            <Button
              key={ex}
              type="button"
              aria-label={ex === "all" ? t("exchanges.all") : ex}
              aria-pressed={active}
              variant="ghost"
              size="sm"
              shape="pill"
              onClick={() => onExchangeChange(ex)}
              className={cn(
                "h-auto gap-1.5 px-3 py-1 text-xs font-medium",
                active
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {ex === "all" ? (
                <>
                  <Globe data-icon="inline-start" />
                  <span>{t("exchanges.all")}</span>
                </>
              ) : (
                <>
                  <ExchangeLogo code={ex} size={16} />
                  {ex === "NASDAQ" && <span>Nasdaq</span>}
                </>
              )}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
