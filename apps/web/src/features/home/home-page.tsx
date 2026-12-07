"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AccountGreeting } from "@/features/account/components/account-details";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatRupiah } from "@/lib/formatters";
import type { HomeDashboardData } from "@/types/home.types";
import { FeaturedStockCard } from "./components/featured-stock-card";
import { MarketToday } from "./components/market-today";
import { TotalAssetsCard } from "./components/total-assets-card";
import { homeView } from "./model/home-view";
import { useHome } from "./use-home";

function HomeLoadingSkeleton() {
  return (
    <div className="grid gap-4.5">
      <div className="grid gap-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-8 w-44" />
      </div>
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,698fr)_minmax(280px,419fr)]">
        <Skeleton className="h-80 w-full rounded-xl" />
        <div className="grid gap-3">
          <Skeleton className="h-48 w-full rounded-xl" />
          <Skeleton className="h-40 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}

function EarnPromo({ apy }: { apy: number }) {
  const t = useTranslations("home");
  const label = `${apy.toFixed(2).replace(".", ",")} % APY`;
  return (
    <section className="flex items-center justify-between gap-4 rounded-2xl border border-white/8 bg-card px-6 py-5">
      <div className="grid gap-0.5">
        <p className="text-sm font-semibold text-foreground">
          {t("earnTitle")} <span className="text-[11px] font-semibold text-success">{label}</span>
        </p>
        <p className="text-[11px] text-muted-foreground">{t("earnSubtitle")}</p>
      </div>
      <Button variant="secondary" nativeButton={false} render={<Link href="/earn" />}>
        {t("startEarn")}
      </Button>
    </section>
  );
}

function RightColumn({ data, earn }: { data: HomeDashboardData; earn?: boolean }) {
  return (
    <div className="grid content-start gap-6">
      <FeaturedStockCard stock={data.featuredStock} series={data.history} />
      <MarketToday />
      {earn ? <EarnPromo apy={data.earnApyPct} /> : null}
    </div>
  );
}

function Onboarding() {
  const t = useTranslations("home");
  return (
    <section className="grid justify-items-center gap-8 rounded-2xl border border-white/8 bg-card px-8 py-10 text-center">
      <h2 className="text-sm font-semibold text-foreground">{t("startSteps")}</h2>
      <div className="flex w-full max-w-md items-start justify-center gap-4">
        <Step n="1" title={t("stepDepositTitle")} hint={t("stepDepositHint")} icon="↓" />
        <span className="mt-5 h-px w-10 bg-white/15" aria-hidden />
        <Step n="2" title={t("stepBuyTitle")} hint={t("stepBuyHint")} icon="+" />
      </div>
      <Button
        nativeButton={false}
        render={<Link href="/deposit" />}
        className="h-10 rounded-full px-5"
      >
        {t("depositNow")}
      </Button>
    </section>
  );
}

function Step({ n, title, hint, icon }: { n: string; title: string; hint: string; icon: string }) {
  return (
    <div className="grid w-36 justify-items-center gap-2">
      <span className="relative grid size-12 place-items-center rounded-xl border border-white/10 bg-secondary text-lg text-foreground">
        {icon}
        <span className="absolute -top-1.5 -right-1.5 grid size-4 place-items-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
          {n}
        </span>
      </span>
      <p className="text-sm font-semibold text-foreground">{title}</p>
      <p className="text-[11px] leading-4 text-muted-foreground">{hint}</p>
    </div>
  );
}

export function HomePage() {
  const t = useTranslations("home");
  const common = useTranslations("common");
  const locale = useActiveLocale();
  const {
    data,
    isLoading,
    isError,
    refetch,
    range,
    customFrom,
    customTo,
    selectPresetRange,
    applyCustomRange,
  } = useHome();

  if (isLoading) return <HomeLoadingSkeleton />;

  if (isError || !data) {
    return (
      <div className="grid gap-4.5">
        <PageHeader eyebrow={<AccountGreeting />} title={t("title")} />
        <section className="flex flex-col items-start gap-3 rounded-2xl border border-white/8 bg-card px-6 py-8">
          <p className="text-sm text-muted-foreground">{t("loadError")}</p>
          <Button type="button" size="sm" onClick={() => void refetch()}>
            {common("tryAgain")}
          </Button>
        </section>
      </div>
    );
  }

  const view = homeView(data);

  return (
    <div className="grid gap-4.5">
      <PageHeader eyebrow={<AccountGreeting />} title={t("title")} />
      {view === "empty" ? (
        <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,698fr)_minmax(280px,419fr)]">
          <Onboarding />
          <RightColumn data={data} />
        </div>
      ) : null}
      {view === "balance" ? (
        <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,698fr)_minmax(280px,419fr)]">
          <section className="grid content-start gap-4">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                {t("rupiahBalance")}
              </p>
              <p className="text-[40px] leading-none font-semibold tracking-tight text-foreground tabular-nums">
                {formatRupiah(data.rupiahBalanceIdr, locale)}
              </p>
            </div>
            <p className="max-w-sm text-sm text-muted-foreground">{t("buyPrompt")}</p>
            <Button
              nativeButton={false}
              render={<Link href={data.featuredStock.href} />}
              className="h-10 w-fit rounded-full px-5"
            >
              {t("buyApple")}
            </Button>
          </section>
          <RightColumn data={data} />
        </div>
      ) : null}
      {view === "portfolio" ? (
        <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,698fr)_minmax(280px,419fr)]">
          <TotalAssetsCard
            data={data}
            range={range}
            customFrom={customFrom}
            customTo={customTo}
            onSelectPreset={selectPresetRange}
            onApplyCustom={applyCustomRange}
          />
          <RightColumn data={data} earn />
        </div>
      ) : null}
    </div>
  );
}
