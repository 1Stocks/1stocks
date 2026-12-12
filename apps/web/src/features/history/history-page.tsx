import {
  ArrowDownLeft,
  ArrowDownToLine,
  ArrowUpFromLine,
  ArrowUpRight,
  ChartNoAxesColumnIncreasing,
  CircleDollarSign,
  List,
  Sprout,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { TransactionHistory } from "./components/transaction-history";
import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/common/page-header";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { dashboardDataSource } from "@/server/dashboard-data-source";
import { demoBuyConfig } from "@/server/devnet-buy-config";

const filters = [
  { value: "semua", key: "all", icon: List },
  { value: "deposit", key: "deposit", icon: ArrowDownToLine },
  { value: "beli", key: "buy", icon: ArrowDownLeft },
  { value: "jual", key: "sell", icon: ArrowUpRight },
  { value: "withdraw", key: "withdraw", icon: ArrowUpFromLine },
  { value: "dividen", key: "dividend", icon: CircleDollarSign },
  { value: "earn", key: "earn", icon: Sprout },
  { value: "trading", key: "trading", icon: ChartNoAxesColumnIncreasing },
] as const;

export async function HistoryPage({ jenis }: { jenis?: string | string[] }) {
  const t = await getTranslations("history");
  const active = filters.find(({ value }) => value === jenis) ?? filters[0];
  const source = dashboardDataSource();
  const legacyBuyer =
    source === "preview" ? (demoBuyConfig("AAPLx") ?? demoBuyConfig("AAPLon"))?.buyer : undefined;
  const historySource = source === "preview" ? (legacyBuyer ? "legacy-devnet" : undefined) : source;
  const hasHistory =
    active.key === "earn" ||
    active.key === "withdraw" ||
    active.key === "all" ||
    (historySource &&
      (historySource === "ledger" ||
        active.key === "buy" ||
        active.key === "trading" ||
        (historySource === "mock-devnet" && (active.key === "deposit" || active.key === "sell"))));

  const empty = (
    <Empty className="min-h-48 border">
      <EmptyHeader>
        <EmptyTitle>
          <h2>{t(`empty.${active.key}`)}</h2>
        </EmptyTitle>
        <EmptyDescription>{t("historyHint")}</EmptyDescription>
      </EmptyHeader>
      {active.key === "all" && (
        <Button nativeButton={false} render={<Link href="/deposit" />}>
          {t("filters.deposit")}
        </Button>
      )}
      {active.key === "earn" && (
        <Button nativeButton={false} variant="outline" render={<Link href="/earn" />}>
          {t("filters.earn")}
        </Button>
      )}
    </Empty>
  );
  return (
    <div className="grid gap-4.5">
      <PageHeader title={t("title")} />
      <nav aria-label={t("filter")} className="flex flex-wrap gap-2">
        {filters
          .filter(({ key }) => key !== "trading" || active.key === "trading")
          .map(({ value, key, icon: Icon }) => (
            <Button
              key={value}
              variant={value === active.value ? "secondary" : "outline"}
              shape="pill"
              size="sm"
              nativeButton={false}
              className={
                value === active.value ? "border border-primary/35 text-primary" : undefined
              }
              render={
                <Link
                  href={value === "semua" ? "/history" : `/history?jenis=${value}`}
                  aria-current={value === active.value ? "page" : undefined}
                />
              }
            >
              <Icon data-icon="inline-start" />
              {t(`filters.${key}`)}
            </Button>
          ))}
      </nav>
      {hasHistory && active.key !== "dividend" ? (
        <TransactionHistory source={historySource} filter={active.key} legacyBuyer={legacyBuyer}>
          {empty}
        </TransactionHistory>
      ) : (
        empty
      )}
    </div>
  );
}
