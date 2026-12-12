"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Bell } from "lucide-react";
import { useTranslations } from "next-intl";
import { NotificationItem } from "@/components/layout/notification-item";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useWalletSession, walletSolanaAddress } from "@/features/account/model/use-wallet-session";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatRupiah, intlTag } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import { useTransactionHistory } from "@/features/history/components/transaction-history/use-transaction-history";
import type { NotificationCategory } from "@/types/notifications.types";

const CATEGORY_TABS: readonly NotificationCategory[] = ["all", "transaction", "security", "bank"];

export function NotificationMenu({ mockDevnet }: { mockDevnet: boolean }) {
  const session = useWalletSession();
  const owner = mockDevnet ? walletSolanaAddress(session) : undefined;
  return <WalletNotifications key={owner} owner={owner} />;
}

function WalletNotifications({ owner }: { owner?: string }) {
  const t = useTranslations("notifications");
  const locale = useActiveLocale();
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<NotificationCategory>("all");
  const [selected, setSelected] = useState<string[]>([]);
  const storageKey = owner && `1stocks:read-notifications:${owner}`;
  const [read, setRead] = useState<string[]>(() => {
    try {
      const saved: unknown = storageKey && JSON.parse(localStorage.getItem(storageKey) ?? "[]");
      return Array.isArray(saved) ? saved.filter((id): id is string => typeof id === "string") : [];
    } catch {
      return [];
    }
  });

  const history = useTransactionHistory(owner ? "mock-devnet" : "legacy-devnet", undefined, open);
  const date = new Intl.DateTimeFormat(intlTag(locale), {
    dateStyle: "medium",
    timeStyle: "short",
  });
  const items = (history.entries ?? []).flatMap((row) =>
    row.status !== "filled" || row.type === "withdraw"
      ? []
      : [
          {
            id: row.id,
            category: "transaction" as const,
            title: t(`confirmed.${row.type}`, { asset: row.token ?? "IDRX" }),
            body: formatRupiah(row.amount, locale),
            timestamp: date.format(row.timestamp),
            read: read.includes(row.id),
          },
        ],
  );
  const unread = items.filter((item) => !item.read);
  const filtered = items.filter((item) => activeTab === "all" || item.category === activeTab);
  const selectedHere = filtered
    .slice(0, 5)
    .filter((item) => !item.read && selected.includes(item.id));

  function markRead(ids: string[]) {
    const next = [...new Set([...ids, ...read])].slice(0, 100);
    setRead(next);
    setSelected([]);
    try {
      if (storageKey) localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // The current menu still reflects the change when browser storage is unavailable.
    }
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="relative size-9 rounded-lg"
            aria-label={t("title")}
          />
        }
      >
        <Bell className="size-4" />
        {unread.length > 0 && (
          <span
            aria-hidden
            className="absolute top-1.5 right-1.5 size-2 rounded-full bg-primary ring-2 ring-background"
          />
        )}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-[min(396px,calc(100vw-1.5rem))] gap-2 rounded-2xl border border-border bg-card p-3 shadow-xl ring-0"
      >
        <div className="flex items-center justify-between gap-2 px-1">
          <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            {t("header")}
          </span>
          {unread.length > 0 ? (
            <Button
              type="button"
              variant="link"
              size="sm"
              className="h-auto px-0 text-xs"
              onClick={() => markRead(unread.map((item) => item.id))}
            >
              {t("markAllRead")}
            </Button>
          ) : !history.isFetching && !history.isError ? (
            <span className="text-xs text-muted-foreground">{t("allRead")}</span>
          ) : null}
        </div>
        <div className="flex items-center gap-1 overflow-x-auto border-b border-border pb-2">
          {CATEGORY_TABS.map((category) => {
            const count = unread.filter(
              (item) => category === "all" || item.category === category,
            ).length;
            return (
              <Button
                key={category}
                type="button"
                variant="ghost"
                size="xs"
                shape="pill"
                aria-pressed={activeTab === category}
                onClick={() => {
                  setActiveTab(category);
                  setSelected([]);
                }}
                className={cn(
                  "shrink-0 gap-1 px-2.5",
                  activeTab === category && "bg-primary/10 text-primary",
                )}
              >
                {t(`tabs.${category}`)}
                {count > 0 && <span>{count}</span>}
              </Button>
            );
          })}
        </div>
        {filtered.length ? (
          filtered.slice(0, 5).map((item) => (
            <NotificationItem
              item={item}
              key={item.id}
              selected={selected.includes(item.id)}
              label={t("select")}
              onSelect={(checked) =>
                setSelected((ids) =>
                  checked ? [...ids, item.id] : ids.filter((id) => id !== item.id),
                )
              }
              onOpen={() => {
                if (!item.read) markRead([item.id]);
                setOpen(false);
              }}
            />
          ))
        ) : (
          <p role="status" className="px-2 py-6 text-center text-sm text-muted-foreground">
            {t(history.isFetching ? "loading" : history.isError ? "loadError" : "empty")}
          </p>
        )}
        {filtered.length > 0 && (
          <Button
            variant="secondary"
            nativeButton={false}
            render={<Link href="/history" onClick={() => setOpen(false)} />}
            className="w-full text-primary"
          >
            {t("viewAll", { count: filtered.length })}
            <ArrowRight data-icon="inline-end" />
          </Button>
        )}
        {selectedHere.length > 0 && (
          <div className="flex items-center justify-between gap-2 border-t border-border pt-2">
            <span className="text-xs text-muted-foreground">
              {t("selected", { count: selectedHere.length })}
            </span>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => markRead(selectedHere.map((item) => item.id))}
            >
              {t("markRead")}
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
