import { DemoBuyHistory } from "./demo-buy-history";
import { getTranslations } from "next-intl/server";
import { NavPills } from "@/components/common/nav-pills";
import { PageHeader } from "@/components/common/page-header";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";

const filters = [
  { value: "semua", key: "all" },
  { value: "beli", key: "buy" },
  { value: "jual", key: "sell" },
  { value: "deposit", key: "deposit" },
  { value: "withdraw", key: "withdraw" },
  { value: "dividen", key: "dividend" },
] as const;

export async function HistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ jenis?: string | string[] }>;
}) {
  const t = await getTranslations("history");
  const { jenis } = await searchParams;
  const active = filters.find(({ value }) => value === jenis) ?? filters[0];

  const empty = (
    <Empty className="min-h-48 border">
      <EmptyHeader>
        <EmptyTitle>
          <h2>{t(`empty.${active.key}`)}</h2>
        </EmptyTitle>
        <EmptyDescription>{t("note")}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
  return (
    <div className="grid gap-4.5">
      <PageHeader title={t("title")} />
      <NavPills
        label={t("filter")}
        items={filters.map(({ value, key }) => ({
          href: value === "semua" ? "/history" : `/history?jenis=${value}`,
          label: t(`filters.${key}`),
          active: value === active.value,
        }))}
      />
      {active.value === "semua" || active.value === "beli" ? (
        <DemoBuyHistory>{empty}</DemoBuyHistory>
      ) : (
        empty
      )}
    </div>
  );
}
