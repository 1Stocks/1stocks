"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  ChartLine,
  CircleHelp,
  History,
  House,
  Settings,
  Sprout,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

type NavLabel = "home" | "markets" | "portfolio" | "earn" | "history" | "help" | "settings";

type NavItem = {
  href: string;
  label: NavLabel;
  icon: LucideIcon;
  related?: string;
};

const mainItems: readonly NavItem[] = [
  { href: "/home", label: "home", icon: House },
  { href: "/markets", label: "markets", icon: ChartLine, related: "/stocks/" },
  { href: "/portfolio", label: "portfolio", icon: Wallet },
  { href: "/earn", label: "earn", icon: Sprout },
  { href: "/history", label: "history", icon: History },
  { href: "/help", label: "help", icon: CircleHelp },
];

const settingsItem: NavItem = { href: "/settings", label: "settings", icon: Settings };

export function navItemCurrent(pathname: string, item: Pick<NavItem, "href" | "related">) {
  const exact = pathname === item.href;
  const active =
    exact ||
    pathname.startsWith(`${item.href}/`) ||
    (item.related !== undefined && pathname.startsWith(item.related));
  if (exact) return "page" as const;
  if (active) return "location" as const;
  return undefined;
}

function NavItemLink({ item }: { item: NavItem }) {
  const pathname = usePathname() ?? "";
  const t = useTranslations("navigation");
  const { setOpenMobile } = useSidebar();
  const current = navItemCurrent(pathname, item);
  const isActive = current !== undefined;
  const Icon = item.icon;
  const label = t(item.label);

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        size="default"
        isActive={isActive}
        tooltip={label}
        className={cn(
          "h-10 rounded-lg border border-transparent px-3 transition-colors",
          isActive
            ? "border-border bg-card text-foreground shadow-xs"
            : "text-muted-foreground hover:bg-card/50 hover:text-foreground",
        )}
        render={
          <Link href={item.href} aria-current={current} onClick={() => setOpenMobile(false)} />
        }
      >
        <Icon className={cn("size-4 shrink-0", isActive ? "text-primary" : "")} />
        <span>{label}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

export function NavMain() {
  const t = useTranslations("navigation");
  return (
    <nav aria-label={t("app")}>
      <SidebarGroup>
        <SidebarGroupContent>
          <SidebarMenu className="gap-1">
            {mainItems.map((item) => (
              <NavItemLink key={item.href} item={item} />
            ))}
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
    </nav>
  );
}

export function NavSettings() {
  return (
    <SidebarMenu>
      <NavItemLink item={settingsItem} />
    </SidebarMenu>
  );
}
