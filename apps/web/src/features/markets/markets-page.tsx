"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { MarketFilters } from "./components/market-filters";
import { MarketTable } from "./components/market-table";
import { useMarkets } from "./use-markets";

export function MarketsPage({ initialQuery = "" }: { initialQuery?: string }) {
  const t = useTranslations("markets");
  const common = useTranslations("common");
  const {
    items,
    total,
    countsByCategory,
    isLoading,
    isError,
    refetch,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    category,
    selectCategory,
    exchange,
    selectExchange,
    sort,
    dir,
    toggleSort,
    resetFilters,
  } = useMarkets({ initialQuery });

  const counts = countsByCategory ?? {
    all: 0,
    tech: 0,
    communication: 0,
    consumer: 0,
    finance: 0,
  };

  return (
    <div className="grid gap-4.5">
      <MarketFilters
        category={category}
        onCategoryChange={selectCategory}
        exchange={exchange}
        onExchangeChange={selectExchange}
        countsByCategory={counts}
      />

      <section aria-label={t("list")}>
        {isLoading ? (
          <Card className="border border-border bg-card/90">
            <CardContent className="grid gap-3 pt-6">
              {Array.from({ length: 6 }, (_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </CardContent>
          </Card>
        ) : isError ? (
          <Card className="border border-border bg-card/90">
            <CardContent className="flex flex-col items-start gap-3 py-8">
              <p className="text-sm text-muted-foreground">{t("loadError")}</p>
              <Button type="button" variant="secondary" size="sm" onClick={() => void refetch()}>
                {common("tryAgain")}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <MarketTable
            items={items}
            total={total}
            category={category}
            sort={sort}
            dir={dir}
            hasNextPage={hasNextPage}
            isFetchingNextPage={isFetchingNextPage}
            onLoadMore={() => void fetchNextPage()}
            onSort={toggleSort}
            onResetFilters={resetFilters}
          />
        )}
      </section>

      <p className="text-xs text-muted-foreground">{t("footnote")}</p>
    </div>
  );
}
