"use client";

import { Building2, Cpu, Globe, LayoutGrid, MessageSquare, ShoppingBag } from "lucide-react";
import { useTranslations } from "next-intl";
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
      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label={t("categoriesLabel")}>
        {CATEGORIES.map(({ id, icon: Icon }) => {
          const active = category === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onCategoryChange(id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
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
            </button>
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
            <button
              key={ex}
              type="button"
              onClick={() => onExchangeChange(ex)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors",
                active
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {ex === "all" ? <Globe className="size-3.5" /> : null}
              <span>{ex === "all" ? t("exchanges.all") : ex}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
