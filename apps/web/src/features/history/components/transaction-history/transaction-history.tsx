"use client";

import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { DetailList, DetailRow } from "@/components/common/detail-list";
import { ExternalLink } from "@/components/common/external-link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatDateTime, formatRupiah } from "@/lib/formatters";
import {
  useTransactionHistory,
  type HistoryEntry,
  type HistorySource,
} from "./use-transaction-history";

export function TransactionHistory({
  source,
  filter,
  legacyBuyer,
  children,
}: {
  source: HistorySource;
  filter: HistoryEntry["type"] | "all";
  legacyBuyer?: string;
  children: ReactNode;
}) {
  const t = useTranslations("history");
  const common = useTranslations("common");
  const demo = useTranslations("demoBuy");
  const product = useTranslations("product");
  const copy = useTranslations("simulation");
  const locale = useActiveLocale();
  const [selected, setSelected] = useState<{ owner?: string; id: string }>();
  const { owner, entries, isPending, isError, refetch } = useTransactionHistory(
    source,
    legacyBuyer,
  );
  const rows = filter === "all" ? entries : entries?.filter(({ type }) => type === filter);
  const active = selected && selected.owner === owner && rows?.find(({ id }) => id === selected.id);
  const title = t(source === "ledger" ? "ledgerTitle" : "devnetTitle");
  const amount = (value: number) => formatRupiah(value, locale, { maximumFractionDigits: 2 });

  if (isPending) return <p role="status">{t("loading")}</p>;
  if (isError) {
    return (
      <div className="flex flex-wrap items-center gap-3" role="alert">
        <p>{t("loadFailed")}</p>
        <Button variant="outline" onClick={() => void refetch()}>
          {common("tryAgain")}
        </Button>
      </div>
    );
  }
  if (!rows?.length) return children;

  return (
    <section className="grid gap-4 rounded-xl border border-border bg-card p-5">
      <h2 className="font-serif text-2xl">{title}</h2>
      <ul className="divide-y divide-border">
        {rows.map((entry) => (
          <li className="flex flex-wrap items-center justify-between gap-2 py-2" key={entry.id}>
            <Button
              type="button"
              variant="ghost"
              className="h-auto min-w-0 justify-start px-2 py-1 text-left text-foreground"
              onClick={() => setSelected({ owner, id: entry.id })}
            >
              <span className="grid gap-0.5">
                <span>
                  {t(`filters.${entry.type}`)}
                  {entry.token && ` ${entry.token}`} · {amount(entry.amount)}
                </span>
                <span className="text-xs font-normal text-muted-foreground">
                  {formatDateTime(new Date(entry.timestamp), locale, { dateStyle: "medium" })}
                </span>
              </span>
            </Button>
            <Badge
              variant={
                entry.status === "filled"
                  ? "positive"
                  : entry.status === "failed"
                    ? "destructive"
                    : "warning"
              }
            >
              {t(`status.${entry.status}`)}
            </Badge>
          </li>
        ))}
      </ul>
      <Drawer
        open={Boolean(active)}
        onOpenChange={(open) => {
          if (!open) setSelected(undefined);
        }}
      >
        <DrawerContent>
          {active && (
            <div className="mx-auto grid w-full max-w-lg gap-4 px-4 pb-5">
              <DrawerHeader>
                <DrawerTitle>{copy("copy.transaction_details")}</DrawerTitle>
                <DrawerDescription>{title}</DrawerDescription>
              </DrawerHeader>
              <DetailList>
                {active.token && (
                  <DetailRow label={product("stock")} value={`Apple · ${active.token}`} />
                )}
                <DetailRow label={copy("copy.transaction")} value={t(`filters.${active.type}`)} />
                <DetailRow label={copy("copy.amount")} value={amount(active.amount)} mono />
                <DetailRow label={t("statusLabel")} value={t(`status.${active.status}`)} />
              </DetailList>
              {active.signature && (
                <ExternalLink
                  href={`https://explorer.solana.com/tx/${active.signature}?cluster=devnet`}
                >
                  {demo("explorer")}
                </ExternalLink>
              )}
            </div>
          )}
        </DrawerContent>
      </Drawer>
    </section>
  );
}
