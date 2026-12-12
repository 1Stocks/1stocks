"use client";

import {
  ArrowDownLeft,
  ArrowDownToLine,
  ArrowUpFromLine,
  ArrowUpRight,
  ChevronRight,
  Sprout,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { DetailList, DetailRow } from "@/components/common/detail-list";
import { TransactionDetails } from "@/components/common/transaction-details";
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
import { SHARE_UNITS, useEarnLedger } from "@/features/earn";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatDateTime, formatNumber, formatRupiah } from "@/lib/formatters";
import {
  useTransactionHistory,
  type HistoryEntry,
  type HistorySource,
} from "./use-transaction-history";

type Row = Omit<HistoryEntry, "type"> & {
  type: HistoryEntry["type"] | "earn-save" | "earn-withdraw";
};

function isEarn(type: Row["type"]) {
  return type === "earn-save" || type === "earn-withdraw";
}

export function TransactionHistory({
  source,
  filter,
  legacyBuyer,
  children,
}: {
  source?: HistorySource;
  filter: HistoryEntry["type"] | "all" | "trading" | "earn";
  legacyBuyer?: string;
  children: ReactNode;
}) {
  const t = useTranslations("history");
  const earn = useTranslations("earn");
  const details = useTranslations("tradeDetails");
  const common = useTranslations("common");
  const demo = useTranslations("demoBuy");
  const product = useTranslations("product");
  const copy = useTranslations("flowCopy");
  const locale = useActiveLocale();
  const [selected, setSelected] = useState<{ scope: string; id: string }>();
  const showEarn = filter === "all" || filter === "earn" || filter === "withdraw";
  const loadAccountHistory = Boolean(
    source && filter !== "earn" && (filter !== "withdraw" || source === "ledger"),
  );
  const { ledger, scope, pending: earnPending } = useEarnLedger(source === "mock-devnet", showEarn);
  const { entries, isPending, isError, refetch } = useTransactionHistory(
    source,
    legacyBuyer,
    loadAccountHistory,
  );
  const earnEntries = ledger.history.map<Row>(({ id, mode, symbol, units, timestamp }) => ({
    id,
    type: mode === "save" ? "earn-save" : "earn-withdraw",
    token: symbol,
    timestamp,
    amount: units / SHARE_UNITS,
    status: "filled",
  }));
  const rows = [...(loadAccountHistory ? (entries ?? []) : []), ...earnEntries]
    .filter(({ type }) => {
      if (filter === "all") return true;
      if (filter === "earn") return isEarn(type);
      if (filter === "withdraw") return type === "withdraw" || type === "earn-withdraw";
      if (filter === "trading") return type === "buy" || type === "sell";
      return type === filter;
    })
    .sort((left, right) => right.timestamp - left.timestamp);
  const active = selected?.scope === scope ? rows.find(({ id }) => id === selected.id) : undefined;
  const title = t(
    rows.some(({ type }) => isEarn(type))
      ? "transactionTitle"
      : source === "ledger"
        ? "ledgerTitle"
        : source === "mock-devnet"
          ? "devnetTitle"
          : "devnetLocalTitle",
  );
  const amount = ({ type, amount }: Row) =>
    isEarn(type)
      ? `${formatNumber(amount, locale, { maximumFractionDigits: 8 })} ${earn("shareUnit")}`
      : formatRupiah(amount, locale, { maximumFractionDigits: 2 });
  const label = (type: Row["type"]) => {
    if (type === "earn-save") return earn("action");
    if (type === "earn-withdraw") return earn("withdrawFromEarn");
    return t(`filters.${type}`);
  };

  const feedback =
    loadAccountHistory && isError ? (
      <div className="flex flex-wrap items-center gap-3" role="alert">
        <p>{t("loadFailed")}</p>
        <Button variant="outline" onClick={() => void refetch()}>
          {common("tryAgain")}
        </Button>
      </div>
    ) : (loadAccountHistory && isPending) || (showEarn && earnPending) ? (
      <p role="status">{t("loading")}</p>
    ) : null;
  if (!rows.length) return feedback ?? children;

  return (
    <section className="grid gap-4 rounded-xl border border-border bg-card p-5">
      <h2 className="font-serif text-2xl">{title}</h2>
      <ul className="divide-y divide-border">
        {rows.map((entry) => {
          const Icon = {
            deposit: ArrowDownToLine,
            buy: ArrowDownLeft,
            sell: ArrowUpRight,
            withdraw: ArrowUpFromLine,
            "earn-save": Sprout,
            "earn-withdraw": ArrowUpFromLine,
          }[entry.type];
          const credit =
            entry.type === "sell" || entry.type === "deposit" || entry.type === "earn-withdraw";
          return (
            <li key={entry.id}>
              <Button
                type="button"
                variant="ghost"
                className="h-auto w-full min-w-0 justify-start gap-2 px-1.5 py-3 text-left sm:gap-3 sm:px-2"
                onClick={() => setSelected({ scope, id: entry.id })}
              >
                <span
                  className={`grid size-9 shrink-0 place-items-center rounded-lg bg-secondary ${credit ? "text-success" : "text-muted-foreground"}`}
                >
                  <Icon aria-hidden className="size-4" />
                </span>
                <span className="grid min-w-0 flex-1 gap-0.5">
                  <span className="truncate text-sm font-semibold">
                    {label(entry.type)}
                    {entry.token && ` ${entry.token}`}
                  </span>
                  <span className="text-xs font-normal text-muted-foreground">
                    {formatDateTime(new Date(entry.timestamp), locale, {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </span>
                </span>
                <span className="grid shrink-0 justify-items-end gap-0.5">
                  <span
                    className={`text-sm font-semibold tabular-nums ${credit ? "text-success" : "text-foreground"}`}
                  >
                    {!isEarn(entry.type) && (credit ? "+" : "−")}
                    {amount(entry)}
                  </span>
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
                </span>
                <ChevronRight
                  aria-hidden
                  className="hidden size-4 text-muted-foreground sm:block"
                />
              </Button>
            </li>
          );
        })}
      </ul>
      {feedback}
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
                <DrawerDescription>{isEarn(active.type) ? earn("demo") : title}</DrawerDescription>
              </DrawerHeader>
              <DetailList>
                {active.token && (
                  <DetailRow
                    label={product("stock")}
                    value={isEarn(active.type) ? active.token : `Apple · ${active.token}`}
                  />
                )}
                <DetailRow label={copy("copy.transaction")} value={label(active.type)} />
                <DetailRow label={copy("copy.amount")} value={amount(active)} mono />
                <DetailRow label={t("statusLabel")} value={t(`status.${active.status}`)} />
              </DetailList>
              {active.signature && (
                <TransactionDetails>
                  <DetailList>
                    <DetailRow label={details("network")} value="Solana Devnet" />
                    <DetailRow
                      label={details("hash")}
                      value={<span className="break-all select-all">{active.signature}</span>}
                      mono
                    />
                  </DetailList>
                  <ExternalLink
                    href={`https://explorer.solana.com/tx/${active.signature}?cluster=devnet`}
                  >
                    {demo("explorer")}
                  </ExternalLink>
                </TransactionDetails>
              )}
            </div>
          )}
        </DrawerContent>
      </Drawer>
    </section>
  );
}
