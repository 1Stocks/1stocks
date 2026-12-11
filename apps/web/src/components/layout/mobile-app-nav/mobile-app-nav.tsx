"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChartNoAxesCombined, History, House, Menu, User, Wallet } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const navigation = [
  { href: "/home", label: "home", icon: House },
  { href: "/markets", label: "markets", icon: ChartNoAxesCombined },
  { href: "/portfolio", label: "assets", icon: Wallet },
  { href: "/history", label: "allActivity", icon: History },
  { href: "/settings", label: "profile", icon: User },
] as const;

export function MobileAppNav() {
  const t = useTranslations("navigation");
  const p = useTranslations("product");
  const pathname = usePathname();
  return (
    <nav
      aria-label={p("mobileNavigation")}
      className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-border bg-background pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {navigation.map(({ href, label, icon: Icon }) => {
        const active =
          pathname === href ||
          pathname.startsWith(`${href}/`) ||
          (label === "markets" && pathname.startsWith("/stocks/")) ||
          (label === "assets" && /^\/(deposit|withdraw)(\/|$)/.test(pathname));
        const text =
          label === "allActivity"
            ? p("historyShort")
            : label === "profile"
              ? p("accountShort")
              : t(label);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-w-0 flex-col items-center justify-center gap-1 px-1 py-2 text-center text-[11px] text-muted-foreground",
              active && "text-primary",
            )}
          >
            <Icon className="size-4" aria-hidden="true" />
            {text}
          </Link>
        );
      })}
    </nav>
  );
}

export function MobileAppMenu() {
  const t = useTranslations("navigation");
  const p = useTranslations("product");
  const links = [
    { href: "/home", title: t("home") },
    { href: "/markets", title: t("markets") },
    { href: "/stocks/aapl", title: t("trade") },
    { href: "/earn", title: t("earn") },
    { href: "/portfolio", title: t("assetSummary") },
    { href: "/deposit", title: t("deposit") },
    { href: "/withdraw", title: t("withdraw") },
    { href: "/history", title: t("allActivity") },
    { href: "/settings", title: t("profile") },
  ];
  return (
    <Sheet>
      <SheetTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="md:hidden"
            aria-label={p("openMenu")}
          />
        }
      >
        <Menu aria-hidden="true" />
      </SheetTrigger>
      <SheetContent side="left" className="overflow-y-auto">
        <SheetTitle className="px-4 pt-4 font-serif text-2xl">1stocks</SheetTitle>
        <div className="grid gap-1 p-3">
          {links.map(({ href, title }) => (
            <SheetClose
              key={href}
              nativeButton={false}
              render={<Link href={href} />}
              className="rounded-md px-3 py-2 hover:bg-secondary focus-visible:ring-2 focus-visible:ring-primary"
            >
              {title}
            </SheetClose>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
}
