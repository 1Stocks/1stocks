"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { LanguageToggle } from "@/components/layout/language-toggle";
import { NotificationMenu } from "@/components/layout/notification-menu";
import { MarketSearch } from "@/features/markets/components/market-search";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";

export function AppHeader() {
  const t = useTranslations("navigation");
  return (
    <header className="flex w-full min-w-0 items-center gap-2 border-b px-3 py-2 sm:px-4">
      <SidebarTrigger className="shrink-0" aria-label={t("toggleSidebar")} />
      <MarketSearch id="pencarian-global" className="min-w-0 flex-1 sm:max-w-[380px]" />
      <Badge variant="brand" className="hidden shrink-0 md:inline-flex">
        {t("purchasePreview")}
      </Badge>
      <div className="ml-auto flex shrink-0 items-center gap-1.5">
        <NotificationMenu />
        <Button size="sm" nativeButton={false} render={<Link href="/deposit" />}>
          {t("deposit")}
        </Button>
        <LanguageToggle />
      </div>
    </header>
  );
}
