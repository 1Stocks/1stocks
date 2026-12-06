"use client";

import { useTranslations } from "next-intl";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { MarketFilters } from "./components/market-filters";
import { MarketSearch } from "./components/market-search";
import { MarketTable } from "./components/market-table";
import { useMarkets } from "./use-markets";

export function MarketsPage({
  initialQuery = "",
  initialPage = 1,
}: {
  initialQuery?: string;
  initialPage?: number;
}) {
  const t = useTranslations("markets");
  const common = useTranslations("common");
  const {
    data,
    isLoading,
    isError,
    refetch,
    query,
    category,
    selectCategory,
    exchange,
    selectExchange,
    sort,
    dir,
    toggleSort,
    page,
    setPage,
    setQuery,
    pageSize,
    resetFilters,
  } = useMarkets({ initialQuery, initialPage });

  const counts = data?.countsByCategory ?? {
    all: 0,
    tech: 0,
    communication: 0,
    consumer: 0,
    finance: 0,
  };

  return (
    <div className="grid gap-4.5">
      <PageHeader
        className="[&>div:last-child]:w-full sm:[&>div:last-child]:w-75"
        title={t("title")}
        description={t("intro")}
        actions={
          <MarketSearch
            id="pencarian-pasar"
            query={query}
            className="w-full"
            onValueChange={(value) => {
              setQuery(value);
              setPage(1);
            }}
          />
        }
      />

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
        ) : isError || !data ? (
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
            items={data.items}
            total={data.total}
            page={page}
            pageSize={pageSize}
            query={query}
            sort={sort}
            dir={dir}
            onSort={toggleSort}
            onPageChange={setPage}
            onResetFilters={resetFilters}
          />
        )}
      </section>

      <p className="text-xs text-muted-foreground">{t("footnote")}</p>
    </div>
  );
}
