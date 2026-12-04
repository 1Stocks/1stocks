"use client";

import Link from "next/link";
import { Sprout } from "lucide-react";
import { useTranslations } from "next-intl";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AccountGreeting } from "@/features/account/components/account-details";
import { FeaturedStockCard } from "./components/featured-stock-card";
import { HomeBanners } from "./components/home-banners";
import { RecentActivityCard } from "./components/recent-activity-card";
import { TotalAssetsCard } from "./components/total-assets-card";
import { useHome } from "./use-home";

function HomeLoadingSkeleton() {
  return (
    <div className="grid gap-4.5">
      <div className="grid gap-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-8 w-44" />
      </div>
      <div className="grid items-start gap-4.5 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Card className="border border-border bg-card/90">
          <CardContent className="grid gap-5 pt-6">
            <Skeleton className="h-10 w-52" />
            <Skeleton className="h-60 w-full" />
            <div className="grid gap-3 sm:grid-cols-3">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          </CardContent>
        </Card>
        <div className="grid gap-3">
          <Skeleton className="h-48 w-full rounded-xl" />
          <Skeleton className="h-56 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function HomePage() {
  const t = useTranslations("home");
  const common = useTranslations("common");
  const {
    data,
    isLoading,
    isError,
    refetch,
    currency,
    setCurrency,
    range,
    customFrom,
    customTo,
    selectPresetRange,
    applyCustomRange,
  } = useHome();

  if (isLoading) {
    return <HomeLoadingSkeleton />;
  }

  if (isError || !data) {
    return (
      <div className="grid gap-4.5">
        <PageHeader eyebrow={<AccountGreeting />} title={t("title")} />
        <Card className="border border-border bg-card/90">
          <CardContent className="flex flex-col items-start gap-3 py-8">
            <p className="text-sm text-muted-foreground">{t("loadError")}</p>
            <Button type="button" variant="secondary" size="sm" onClick={() => void refetch()}>
              {common("tryAgain")}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="grid gap-4.5">
      <PageHeader eyebrow={<AccountGreeting />} title={t("title")} />

      <HomeBanners
        accountStatus={data.accountStatus}
        marketStatus={data.marketStatus}
        stockName={data.featuredStock.name}
      />

      <div className="grid items-start gap-4.5 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <TotalAssetsCard
          data={data}
          currency={currency}
          onCurrencyChange={setCurrency}
          range={range}
          customFrom={customFrom}
          customTo={customTo}
          onSelectPreset={selectPresetRange}
          onApplyCustom={applyCustomRange}
        />

        <div className="grid gap-3.5">
          <FeaturedStockCard stock={data.featuredStock} currency={currency} />

          <Card className="border border-border bg-card/90">
            <CardContent className="grid gap-3 pt-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/15 text-primary">
                    <Sprout className="size-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{t("earnTitle")}</p>
                    <p className="text-xs text-muted-foreground">{t("earnSubtitle")}</p>
                  </div>
                </div>
                <span className="text-sm font-semibold text-primary tabular-nums">
                  {data.earnApyPct.toFixed(2).replace(".", ",")}%
                </span>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                nativeButton={false}
                render={<Link href="/earn" />}
              >
                {t("startEarn")}
              </Button>
            </CardContent>
          </Card>

          <RecentActivityCard items={data.recentActivity} />
        </div>
      </div>
    </div>
  );
}
