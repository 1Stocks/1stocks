"use client";

import Link from "next/link";
import { Inbox } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia } from "@/components/ui/empty";
import { cn } from "@/lib/utils";
import type { RecentActivityItem } from "@/types/home.types";

export function RecentActivityCard({ items }: { items: RecentActivityItem[] }) {
  const t = useTranslations("home");

  return (
    <Card className="border border-border bg-card/90" aria-labelledby="aktivitas-terbaru">
      <CardHeader>
        <CardTitle>
          <h2 id="aktivitas-terbaru" className="text-base font-semibold">
            {t("recentActivity")}
          </h2>
        </CardTitle>
        <CardAction>
          <Button variant="link" size="sm" nativeButton={false} render={<Link href="/history" />}>
            {t("all")}
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        {items.length > 0 ? (
          <ul className="divide-y divide-border/60">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">{item.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.dateLabel} · {item.statusLabel}
                  </p>
                </div>
                <span
                  className={cn(
                    "shrink-0 text-sm font-medium tabular-nums",
                    item.isPositive ? "text-primary" : "text-foreground",
                  )}
                >
                  {item.amountLabel}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <Empty className="border border-border/70">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Inbox />
              </EmptyMedia>
              <EmptyDescription>{t("noTransactions")}</EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
      </CardContent>
    </Card>
  );
}
