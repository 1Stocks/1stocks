"use client";

import Link from "next/link";
import { ArrowDownToLine, ChartNoAxesColumnIncreasing, Clock3, Sprout, Wallet } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useTranslations } from "next-intl";
import { MascotStatus } from "@/components/common/mascot-status";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AccountGreeting } from "@/features/account/components/account-details";
import { EARN_APY } from "@/features/earn";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatNumber } from "@/lib/formatters";
import type { HomeDashboardData } from "@/types/home.types";
import { FeaturedStockCard } from "./components/featured-stock-card";
import { MarketToday } from "./components/market-today";
import { TotalAssetsCard } from "./components/total-assets-card";
import { homeView } from "./model/home-view";
import { useHome } from "./use-home";
import styles from "./home.module.css";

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

function EarnPromo() {
  const t = useTranslations("home");
  const locale = useActiveLocale();
  return (
    <section
      className="grid gap-3 rounded-[14px] border border-success/25 bg-card bg-[linear-gradient(135deg,color-mix(in_srgb,var(--success)_7%,transparent),transparent_60%)] p-[18px]"
      aria-label={t("earnTitle")}
    >
      <div className="flex items-center gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-success/12 text-success">
          <Sprout className="size-5" />
        </span>
        <div className="mr-auto grid gap-0.5">
          <h2 className="font-serif text-xl">{t("earnTitle")}</h2>
          <p className="text-xs text-muted-foreground">{t("earnSubtitle")}</p>
        </div>
        <span className="font-mono text-success">
          {formatNumber(EARN_APY / 100, locale, { style: "percent", minimumFractionDigits: 2 })}
        </span>
      </div>
      <Button variant="outline" nativeButton={false} render={<Link href="/earn" />}>
        {t("startEarn")}
      </Button>
    </section>
  );
}

function RightColumn({ data }: { data: HomeDashboardData }) {
  return (
    <div className={`grid content-start gap-4 ${styles.reveal}`}>
      <FeaturedStockCard stock={data.featuredStock} />
      <MarketToday />
      <EarnPromo />
    </div>
  );
}

function Onboarding({ connectWallet }: { connectWallet?: boolean }) {
  const t = useTranslations("home");
  const product = useTranslations("product");
  if (connectWallet)
    return (
      <section className="grid justify-items-start gap-3 border-y border-border py-5">
        <MascotStatus variant="loading-hd" />
        <h2 className="font-display text-lg font-semibold">{product("walletAssetsTitle")}</h2>
        <p className="text-sm text-muted-foreground">{product("walletAssetsBody")}</p>
        <Button nativeButton={false} render={<Link href="/portfolio" />}>
          {product("openPortfolio")}
        </Button>
      </section>
    );
  return (
    <section className="grid justify-items-center gap-5 rounded-xl border border-dashed border-border bg-background/35 px-3 py-7 text-center sm:px-6">
      <MascotStatus variant="loading-hd" />
      <h2 className="text-sm font-semibold text-foreground">{t("startSteps")}</h2>
      <div className="grid w-full max-w-md grid-cols-[minmax(0,1fr)_2rem_minmax(0,1fr)] items-start gap-2">
        <Step
          n="1"
          title={t("stepDepositTitle")}
          hint={t("stepDepositHint")}
          icon={ArrowDownToLine}
        />
        <span className={`mt-6 h-px w-full ${styles.connector}`} aria-hidden />
        <Step
          n="2"
          title={t("stepBuyTitle")}
          hint={t("stepBuyHint")}
          icon={ChartNoAxesColumnIncreasing}
        />
      </div>
      <Button nativeButton={false} render={<Link href="/deposit" />}>
        {t("depositNow")}
      </Button>
    </section>
  );
}

function Step({
  n,
  title,
  hint,
  icon: Icon,
}: {
  n: string;
  title: string;
  hint: string;
  icon: typeof Wallet;
}) {
  return (
    <div className="grid min-w-0 justify-items-center gap-2">
      <span className="relative grid size-12 place-items-center rounded-xl border border-white/10 bg-secondary text-lg text-foreground">
        <Icon className="size-5 text-primary" />
        <span className="absolute -top-1.5 -right-1.5 grid size-4 place-items-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
          {n}
        </span>
      </span>
      <p className="text-sm font-semibold text-foreground">{title}</p>
      <p className="text-[11px] leading-4 text-muted-foreground">{hint}</p>
    </div>
  );
}

export function HomePage({ mockDevnet = false }: { mockDevnet?: boolean }) {
  const t = useTranslations("home");
  const common = useTranslations("common");
  const product = useTranslations("product");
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
    walletOwner,
    walletPending,
    walletError,
    retryWallet,
  } = useHome(mockDevnet);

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
    <div className={`grid gap-4.5 ${styles.reveal}`}>
      <header>
        <h1 className="sr-only">{t("title")}</h1>
        <p className="text-xl font-semibold tracking-tight sm:text-2xl">
          <AccountGreeting />
        </p>
      </header>
      {data.marketStatus !== "open" && (
        <Alert variant="warning">
          <Clock3 />
          <AlertDescription>
            {product(data.marketStatus === "weekend" ? "marketWeekend" : "marketClosed")}
          </AlertDescription>
        </Alert>
      )}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        {walletPending ? (
          <Skeleton className="h-80 w-full rounded-xl" />
        ) : walletError ? (
          <section
            className="grid content-start justify-items-start gap-3 rounded-xl border border-border bg-card p-6"
            role="alert"
          >
            <h2 className="font-display text-lg font-semibold">{product("walletAssetsTitle")}</h2>
            <p>{product("walletAssetsError")}</p>
            <Button variant="outline" onClick={() => void retryWallet()}>
              {common("tryAgain")}
            </Button>
          </section>
        ) : (
          <TotalAssetsCard
            data={data}
            range={range}
            customFrom={customFrom}
            customTo={customTo}
            onSelectPreset={selectPresetRange}
            onApplyCustom={applyCustomRange}
            walletSnapshot={mockDevnet}
            guidance={
              view === "empty" || (mockDevnet && !walletOwner) ? (
                <Onboarding connectWallet={mockDevnet && !walletOwner} />
              ) : undefined
            }
          />
        )}
        <RightColumn data={data} />
      </div>
    </div>
  );
}
