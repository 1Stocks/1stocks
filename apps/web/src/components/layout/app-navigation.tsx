"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";

const navigation = [
  { href: "/home", label: "home", icon: "home-inactive", activeIcon: "home" },
  {
    href: "/markets",
    label: "markets",
    icon: "market",
    activeIcon: "market-active",
    related: "/stocks/",
  },
  { href: "/portfolio", label: "portfolio", icon: "portfolio" },
  { href: "/history", label: "history", icon: "history" },
  { href: "/help", label: "help", icon: "help" },
  { href: "/settings", label: "settings", icon: "settings" },
] as const;

export function AppNavigation() {
  const pathname = usePathname();
  const t = useTranslations("navigation");

  return (
    <nav
      aria-label={t("app")}
      className="col-span-2 row-start-2 flex min-w-0 flex-wrap gap-1 lg:flex-1 lg:flex-col"
    >
      {navigation.map((item) => {
        const exact = pathname === item.href;
        const active =
          exact ||
          pathname.startsWith(`${item.href}/`) ||
          ("related" in item && pathname.startsWith(item.related));
        const icon = active && "activeIcon" in item ? item.activeIcon : item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={exact ? "page" : active ? "location" : undefined}
            className="flex min-h-10 items-center gap-1.5 rounded-[9px] px-2 text-[13px] text-landing-muted hover:bg-landing-badge hover:text-foreground aria-[current]:bg-landing-badge aria-[current]:text-foreground lg:gap-2.5 lg:px-2.5 lg:text-[15px] lg:last:mt-auto"
          >
            <Image
              src={`/app-ui/${icon}.svg`}
              alt=""
              width={18}
              height={18}
              unoptimized
              className="hidden sm:block"
            />
            {t(item.label)}
          </Link>
        );
      })}
    </nav>
  );
}
