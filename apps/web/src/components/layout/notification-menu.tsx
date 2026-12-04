"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Bell, Check, Landmark, ShieldAlert, TrendingUp } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { getNotifications, markNotificationsRead } from "@/services/notifications.service";
import type { NotificationCategory, NotificationItem } from "@/types/notifications.types";

const CATEGORY_TABS: readonly NotificationCategory[] = ["all", "transaction", "security", "bank"];

function CategoryIcon({ category }: { category: NotificationItem["category"] }) {
  switch (category) {
    case "security":
      return <ShieldAlert className="size-4 text-warning" />;
    case "bank":
      return <Landmark className="size-4 text-info" />;
    case "transaction":
    default:
      return <TrendingUp className="size-4 text-primary" />;
  }
}

export function NotificationMenu() {
  const t = useTranslations("notifications");
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<NotificationCategory>("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const { data } = useQuery({
    queryKey: ["notifications"],
    queryFn: ({ signal }) => getNotifications(signal),
  });

  const markReadMutation = useMutation({
    mutationFn: (ids?: string[]) => markNotificationsRead(ids),
    onSuccess: (updated) => {
      queryClient.setQueryData(["notifications"], updated);
      setSelectedIds([]);
    },
  });

  const items = data?.items ?? [];
  const unreadCount = data?.unreadCount ?? 0;

  const filteredItems =
    activeTab === "all" ? items : items.filter((item) => item.category === activeTab);

  const counts: Record<NotificationCategory, number> = {
    all: items.length,
    transaction: items.filter((i) => i.category === "transaction").length,
    security: items.filter((i) => i.category === "security").length,
    bank: items.filter((i) => i.category === "bank").length,
  };

  function toggleSelect(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="relative size-9 rounded-lg border-border bg-card/70 hover:bg-card"
            aria-label={t("title")}
          />
        }
      >
        <Bell className="size-4" />
        {unreadCount > 0 ? (
          <span
            aria-hidden="true"
            className="absolute top-1.5 right-1.5 size-2 rounded-full bg-primary ring-2 ring-background"
          />
        ) : null}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-[min(420px,calc(100vw-1.5rem))] border-border bg-card p-0 shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            {t("header")}
          </span>
          {selectedIds.length > 0 ? (
            <Button
              type="button"
              variant="link"
              size="sm"
              className="h-auto gap-1 px-0 text-xs font-medium"
              onClick={() => markReadMutation.mutate(selectedIds)}
            >
              <Check className="size-3.5" />
              {t("markSelectedRead", { count: selectedIds.length })}
            </Button>
          ) : unreadCount > 0 ? (
            <Button
              type="button"
              variant="link"
              size="sm"
              className="h-auto px-0 text-xs font-medium"
              onClick={() => markReadMutation.mutate(undefined)}
            >
              {t("markAllRead")}
            </Button>
          ) : null}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-border px-3 py-2.5">
          {CATEGORY_TABS.map((cat) => {
            const active = activeTab === cat;
            return (
              <Button
                key={cat}
                type="button"
                variant="outline"
                size="xs"
                shape="pill"
                aria-pressed={active}
                onClick={() => setActiveTab(cat)}
                className={cn(
                  "h-auto shrink-0 gap-1.5 px-2.5 py-1 text-xs font-medium",
                  active
                    ? "border-primary/60 bg-primary/10 text-foreground"
                    : "border-border bg-background/40 text-muted-foreground hover:text-foreground",
                )}
              >
                <span>{t(`tabs.${cat}`)}</span>
                <span className="text-[11px] text-muted-foreground">{counts[cat]}</span>
              </Button>
            );
          })}
        </div>

        <div className="max-h-80 divide-y divide-border/70 overflow-y-auto">
          {filteredItems.length > 0 ? (
            filteredItems.map((item) => {
              const checked = selectedIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  className={cn(
                    "flex items-start gap-3 px-4 py-3 transition-colors hover:bg-muted/30",
                    !item.read && "bg-primary/5",
                  )}
                >
                  <Checkbox
                    checked={checked}
                    onCheckedChange={() => toggleSelect(item.id)}
                    aria-label={item.title}
                    className="mt-1"
                  />
                  <div className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg border border-border bg-background/60">
                    <CategoryIcon category={item.category} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm leading-snug font-medium text-foreground">
                        {item.title}
                      </p>
                      {!item.read ? (
                        <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" />
                      ) : null}
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                      {item.body}
                    </p>
                    <p className="mt-1 text-[11px] text-muted-foreground/80">{item.timestamp}</p>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="px-4 py-8 text-center text-sm text-muted-foreground">{t("empty")}</div>
          )}
        </div>

        <div className="border-t border-border px-4 py-2.5 text-center">
          <Link
            href="/history"
            onClick={() => setOpen(false)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
          >
            <span>{t("viewAll", { count: items.length })}</span>
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </PopoverContent>
    </Popover>
  );
}
