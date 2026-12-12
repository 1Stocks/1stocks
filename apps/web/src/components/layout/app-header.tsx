"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Bell,
  ChartNoAxesColumnIncreasing,
  ChevronDown,
  CircleHelp,
  CircleUserRound,
  History,
  Landmark,
  LogOut,
  Monitor,
  Settings2,
  ShieldCheck,
  ScrollText,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { AssetMenuSummary } from "@/components/layout/asset-menu-summary";
import { MobileAppMenu } from "@/components/layout/mobile-app-nav";
import { NotificationMenu } from "@/components/layout/notification-menu";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EARN_APY } from "@/features/earn";
import { MarketSearch } from "@/features/markets/components/market-search";
import { SignInButton } from "@/features/account/components/sign-in-button";
import { useWalletSession } from "@/features/account/model/use-wallet-session";
import { setLocale } from "@/i18n/set-locale";
import { useActiveLocale } from "@/i18n/use-locale";
import type { Locale } from "@/i18n/config";
import { formatNumber, intlTag } from "@/lib/formatters";
import { cn } from "@/lib/utils";

const AVATAR_CLASS =
  "grid size-8 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,var(--avatar-from),var(--avatar-to))] text-sm font-medium text-primary-foreground";

type MenuItem = {
  href: string;
  title: string;
  description?: string;
  icon?: LucideIcon;
};

function currentFor(pathname: string, href: string) {
  if (pathname === href) return "page" as const;
  if (pathname.startsWith(`${href}/`)) return "location" as const;
  return undefined;
}

function NavLink({
  href,
  children,
  active,
}: {
  href: string;
  children: ReactNode;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative inline-flex h-10 items-center gap-1 px-2.5 text-sm whitespace-nowrap",
        active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
      {active ? (
        <span className="absolute inset-x-2.5 -bottom-3.5 h-0.5 rounded-full bg-primary" />
      ) : null}
    </Link>
  );
}

const menuCardClass =
  "rounded-xl border-0 bg-card p-[9px] text-popover-foreground shadow-[0_16px_40px_rgba(0,0,0,0.45)] ring-0";

function MenuCardItem({ item }: { item: MenuItem }) {
  return (
    <DropdownMenuItem
      className="h-auto min-h-13 justify-start gap-2.5 rounded-[10px] px-2 py-1.5 focus:bg-secondary data-highlighted:bg-secondary"
      render={<Link href={item.href} />}
    >
      {item.icon && (
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-secondary text-primary">
          <item.icon aria-hidden className="size-4" />
        </span>
      )}
      <span className="grid gap-0.5">
        <span className="text-sm leading-4 font-semibold text-foreground">{item.title}</span>
        {item.description && (
          <span className="text-xs leading-4 text-muted-foreground">{item.description}</span>
        )}
      </span>
    </DropdownMenuItem>
  );
}

function NavDropdown({
  label,
  active,
  items,
  align = "start",
  summary,
  openOnHover = true,
}: {
  label: string;
  active: boolean;
  items?: readonly MenuItem[];
  align?: "start" | "end";
  summary?: ReactNode;
  openOnHover?: boolean;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        openOnHover={openOnHover}
        closeDelay={150}
        className={cn(
          "relative inline-flex h-10 items-center gap-1 px-2.5 text-sm whitespace-nowrap",
          active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
        )}
      >
        {label}
        <ChevronDown className="size-3 opacity-70" />
        {active ? (
          <span className="absolute inset-x-2.5 -bottom-3.5 h-0.5 rounded-full bg-primary" />
        ) : null}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align={align}
        sideOffset={10}
        className={cn(
          menuCardClass,
          align === "end"
            ? "w-[min(320px,calc(100vw-1.5rem))] rounded-[14px] border border-white/8 p-[11px]"
            : "w-[300px]",
        )}
      >
        {summary}
        {items?.map((item) => (
          <MenuCardItem key={item.href + item.title} item={item} />
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function AccountLanguage() {
  const t = useTranslations("navigation");
  const locale = useActiveLocale();
  const router = useRouter();

  async function choose(next: Locale) {
    if (next === locale) return;
    await setLocale(next);
    router.refresh();
  }

  return (
    <div className="my-1 grid gap-2 border-y border-border px-3 py-2">
      <span className="text-xs text-muted-foreground">{t("language")}</span>
      <div className="grid grid-cols-2 gap-1 rounded-lg bg-background p-1">
        {(
          [
            ["id", t("localeId")],
            ["en", t("localeEn")],
          ] as const
        ).map(([value, label]) => (
          <Button
            key={value}
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => void choose(value)}
            className={cn(
              "h-auto rounded-md px-2 py-1.5 text-xs",
              locale === value ? "bg-secondary text-primary" : "text-muted-foreground",
            )}
          >
            {label}
          </Button>
        ))}
      </div>
    </div>
  );
}

function AvatarMenu() {
  const t = useTranslations("navigation");
  const account = useTranslations("account");
  const locale = useActiveLocale();
  const router = useRouter();
  const session = useWalletSession();
  const signedIn = session.status === "signed-in";
  const email = signedIn ? session.email || session.google?.email : undefined;
  const label = signedIn
    ? session.google?.name || email || account("accountFallback")
    : account("menu");
  const detail = signedIn ? email || account("activeSession") : account("purchasePreview");
  const initial = label.slice(0, 1).toLocaleUpperCase(intlTag(locale));
  const beforeLanguage: MenuItem[] = [
    { href: "/settings", title: t("profile"), icon: CircleUserRound },
    { href: "/settings/security", title: t("security"), icon: ShieldCheck },
    { href: "/settings/accounts", title: t("payoutAccounts"), icon: Landmark },
    { href: "/settings/notifications", title: t("notificationSettings"), icon: Bell },
    { href: "/settings/appearance", title: t("appearance"), icon: Monitor },
    { href: "/settings/advanced", title: t("advanced"), icon: Settings2 },
  ];
  const afterLanguage: MenuItem[] = [
    { href: "/help", title: t("help"), icon: CircleHelp },
    { href: "/disclaimer", title: t("disclaimer"), icon: ScrollText },
  ];

  function signOut() {
    if (session.status !== "signed-in") return;
    void Promise.resolve(session.logout()).then(() => router.push("/"));
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        openOnHover
        closeDelay={150}
        className={AVATAR_CLASS}
        aria-label={account("menu")}
      >
        {initial}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={10} className={cn(menuCardClass, "w-[276px]")}>
        <div className="mb-1 flex items-center gap-2.5 border-b border-border px-3 py-3">
          <span className={AVATAR_CLASS}>{initial}</span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-medium">{label}</span>
            <span className="block truncate text-xs text-muted-foreground">{detail}</span>
          </span>
        </div>
        {beforeLanguage.map((item) => (
          <DropdownMenuItem
            key={item.title}
            className="gap-2.5 rounded-lg px-3 py-2 font-medium items-start justify-start"
            render={<Link href={item.href} />}
          >
            {item.icon && <item.icon className="size-4 text-muted-foreground" />}
            {item.title}
          </DropdownMenuItem>
        ))}
        <AccountLanguage />
        {afterLanguage.map((item) => (
          <DropdownMenuItem
            key={item.title}
            className="gap-2.5 rounded-lg px-3 py-2 font-medium items-start justify-start"
            render={<Link href={item.href} />}
          >
            {item.icon && <item.icon className="size-4 text-muted-foreground" />}
            {item.title}
          </DropdownMenuItem>
        ))}
        <div className="px-1 py-1">
          {signedIn ? (
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start text-destructive"
              type="button"
              disabled={session.pending}
              onClick={signOut}
            >
              <LogOut data-icon="inline-start" />
              {session.pending ? account("signingOut") : account("signOut")}
            </Button>
          ) : (
            <SignInButton variant="ghost" size="sm" className="w-full justify-start" />
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function AppHeader({ mockDevnet, ledger }: { mockDevnet: boolean; ledger: boolean }) {
  const t = useTranslations("navigation");
  const pathname = usePathname() ?? "";
  const locale = useActiveLocale();
  const orderActive = pathname.startsWith("/history");
  const assetsActive = ["/portfolio", "/deposit", "/withdraw"].some(
    (href) => pathname === href || pathname.startsWith(`${href}/`),
  );

  return (
    <header className="sticky top-0 z-40 flex h-[60px] w-full min-w-0 items-center gap-1.5 border-b border-border bg-background/90 px-3 backdrop-blur-md sm:px-6 lg:gap-4">
      <MobileAppMenu />
      <Link
        href="/home"
        aria-label={t("homeLink")}
        className="inline-flex shrink-0 items-center gap-1.5 text-lg font-bold tracking-tight"
      >
        <Image src="/brand/icon.svg" alt="" width={24} height={24} />
        <span className="max-[360px]:hidden">
          <span className="text-primary">1</span>stocks
        </span>
      </Link>

      <nav aria-label={t("app")} className="hidden items-center md:flex">
        <NavLink href="/home" active={currentFor(pathname, "/home") !== undefined}>
          {t("home")}
        </NavLink>
        <NavLink
          href="/markets"
          active={pathname === "/markets" || pathname.startsWith("/markets/")}
        >
          {t("markets")}
        </NavLink>
        <NavLink href="/stocks/aapl" active={pathname.startsWith("/stocks/")}>
          {t("trade")}
        </NavLink>
        <NavLink href="/earn" active={currentFor(pathname, "/earn") !== undefined}>
          {t("earn")}
          <span
            aria-hidden
            className="hidden rounded bg-success/10 px-1 font-mono text-[10px] text-success xl:inline"
          >
            APY{" "}
            {formatNumber(EARN_APY / 100, locale, { style: "percent", minimumFractionDigits: 2 })}
          </span>
        </NavLink>
        <NavDropdown
          label={t("orders")}
          active={orderActive}
          items={[
            {
              href: "/history?jenis=trading",
              title: t("tradeHistory"),
              description: t("tradeHistoryHint"),
              icon: ChartNoAxesColumnIncreasing,
            },
            {
              href: "/history",
              title: t("allActivity"),
              description: t("allActivityHint"),
              icon: History,
            },
            {
              href: "/history?jenis=deposit",
              title: t("depositHistory"),
              description: t("depositHistoryHint"),
              icon: ArrowDownToLine,
            },
            {
              href: "/history?jenis=withdraw",
              title: t("withdrawHistory"),
              description: t("withdrawHistoryHint"),
              icon: ArrowUpFromLine,
            },
          ]}
        />
      </nav>

      <MarketSearch id="pencarian-global" className="hidden w-full min-w-0 flex-1 lg:block" />

      <div className="ml-auto flex shrink-0 items-center gap-0.5 sm:gap-2 lg:ml-0">
        <Button
          size="sm"
          className="px-2 sm:px-3"
          nativeButton={false}
          render={<Link href="/deposit" />}
        >
          {t("deposit")}
        </Button>
        <NavDropdown
          align="end"
          summary={<AssetMenuSummary mockDevnet={mockDevnet} ledger={ledger} />}
          label={t("assets")}
          active={assetsActive}
          openOnHover={false}
        />
        <NotificationMenu mockDevnet={mockDevnet} />
        <AvatarMenu />
      </div>
    </header>
  );
}
