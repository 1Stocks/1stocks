"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell } from "lucide-react";
import { useTranslations } from "next-intl";
import { NotificationItem } from "@/components/layout/notification-item";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { getNotifications, markNotificationsRead } from "@/services/notifications.service";
import type { NotificationCategory } from "@/types/notifications.types";

const CATEGORY_TABS: readonly NotificationCategory[] = ["all", "transaction", "security", "bank"];

export function NotificationMenu() {
  const t = useTranslations("notifications");
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<NotificationCategory>("all");

  const { data } = useQuery({
    queryKey: ["notifications"],
    queryFn: ({ signal }) => getNotifications(signal),
  });

  const markReadMutation = useMutation({
    mutationFn: () => markNotificationsRead(),
    onSuccess: (updated) => {
      queryClient.setQueryData(["notifications"], updated);
    },
  });

  const items = data?.items ?? [];
  const unreadCount = data?.unreadCount ?? 0;
  const filteredItems =
    activeTab === "all" ? items : items.filter((item) => item.category === activeTab);

  const counts: Record<NotificationCategory, number> = {
    all: items.length,
    transaction: items.filter((item) => item.category === "transaction").length,
    security: items.filter((item) => item.category === "security").length,
    bank: items.filter((item) => item.category === "bank").length,
  };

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
        className="w-[min(396px,calc(100vw-1.5rem))] gap-2.5 rounded-2xl border border-white/8 bg-card p-4 shadow-xl ring-0"
      >
        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            {t("header")}
          </span>
          {unreadCount > 0 ? (
            <Button
              type="button"
              variant="link"
              size="sm"
              className="h-auto px-0 text-xs font-medium text-primary"
              onClick={() => markReadMutation.mutate()}
            >
              {t("markAllRead")}
            </Button>
          ) : null}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto">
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
                  "h-auto shrink-0 gap-1 border-transparent px-2.5 py-1 text-xs font-medium",
                  active
                    ? "bg-primary/10 text-primary hover:bg-primary/10"
                    : "bg-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                <span>{t(`tabs.${cat}`)}</span>
                <span>{counts[cat]}</span>
              </Button>
            );
          })}
        </div>

        <div className="max-h-80 overflow-y-auto">
          {filteredItems.length > 0 ? (
            filteredItems.map((item) => <NotificationItem key={item.id} item={item} />)
          ) : (
            <div className="px-2 py-8 text-center text-sm text-muted-foreground">{t("empty")}</div>
          )}
        </div>

        <div className="text-center">
          <Button
            variant="secondary"
            nativeButton={false}
            render={<Link href="/history" onClick={() => setOpen(false)} />}
            className="w-full text-primary"
          >
            {t("viewAll", { count: items.length })}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
