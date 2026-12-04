"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { LanguageToggle } from "@/components/layout/language-toggle";
import { NotificationMenu } from "@/components/layout/notification-menu";
import { MarketSearch } from "@/features/markets/components/market-search";
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";

export function AppHeader() {
  const t = useTranslations("navigation");
  return (
    <header className="flex w-full min-w-0 items-center gap-2.5 border-b border-border bg-background/95 px-3 py-2.5 backdrop-blur-xs sm:px-5">
      <SidebarTrigger className="shrink-0" aria-label={t("toggleSidebar")} />
      <MarketSearch
        id="pencarian-global"
        className="min-w-0 flex-1 sm:max-w-[420px]"
      />
      <div className="hidden shrink-0 items-center gap-2 rounded-full border border-border bg-card/80 px-3 py-1 text-xs text-muted-foreground lg:inline-flex">
        <span className="size-2 rounded-full bg-primary" aria-hidden="true" />
        <span>{t("marketStatusWeekend")}</span>
      </div>
      <div className="ml-auto flex shrink-0 items-center gap-2">
        <LanguageToggle />
        <NotificationMenu />
        <Button
          size="sm"
          className="bg-foreground text-background hover:bg-foreground/90"
          nativeButton={false}
          render={<Link href="/deposit" />}
        >
          {t("deposit")}
        </Button>
        <Button
          size="sm"
          variant="outline"
          className="hidden sm:inline-flex"
          nativeButton={false}
          render={<Link href="/withdraw" />}
        >
          {t("withdraw")}
        </Button>
      </div>
    </header>
  );
}
