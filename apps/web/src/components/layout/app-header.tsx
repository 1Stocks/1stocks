"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useState } from "react";
import { ChevronDown } from "lucide-react";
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
import { MarketSearch } from "@/features/markets/components/market-search";
import { SignInButton } from "@/features/account/components/sign-in-button";
import { WalletDetails } from "@/features/account/components/wallet-details";
import { useWalletSession } from "@/features/account/model/use-wallet-session";
import { setLocale } from "@/i18n/set-locale";
import { useActiveLocale } from "@/i18n/use-locale";
import type { Locale } from "@/i18n/config";
import { intlTag } from "@/lib/formatters";
import { cn } from "@/lib/utils";

const AVATAR_CLASS =
  "grid size-8 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,var(--avatar-from),var(--avatar-to))] text-sm font-medium text-primary-foreground";

type MenuItem = {
  href: string;
  title: string;
  description?: string;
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
      className="h-[53px] flex-col items-start justify-center gap-0.5 rounded-[10px] px-3 py-0 focus:bg-secondary data-highlighted:bg-secondary"
      render={<Link href={item.href} />}
    >
      <span className="text-sm leading-4 font-semibold text-foreground">{item.title}</span>
      {item.description ? (
        <span className="text-xs leading-[15px] text-muted-foreground">{item.description}</span>
      ) : null}
    </DropdownMenuItem>
  );
}

function NavDropdown({
  label,
  active,
  items,
  asset = false,
  summary,
}: {
  label: string;
  active: boolean;
  items: readonly MenuItem[];
  asset?: boolean;
  summary?: ReactNode;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        openOnHover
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
        align={asset ? "end" : "start"}
        sideOffset={10}
        className={cn(
          menuCardClass,
          asset
            ? "w-[min(320px,calc(100vw-1.5rem))] rounded-[14px] border border-white/8 p-[11px]"
            : "w-[300px]",
        )}
      >
        {summary}
        {items.map((item) => (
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
    <div className="grid gap-2 px-3 py-2">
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

function AvatarMenu({ mockDevnet, ledger }: { mockDevnet: boolean; ledger: boolean }) {
  const t = useTranslations("navigation");
  const account = useTranslations("account");
  const locale = useActiveLocale();
  const router = useRouter();
  const session = useWalletSession();
  const [open, setOpen] = useState(false);
  const signedIn = session.status === "signed-in";
  const email = signedIn ? session.email || session.google?.email : undefined;
  const label = signedIn
    ? session.google?.name || email || account("accountFallback")
    : account("menu");
  const detail = signedIn ? email || account("activeSession") : account("purchasePreview");
  const initial = label.slice(0, 1).toLocaleUpperCase(intlTag(locale));
  const beforeLanguage: MenuItem[] = [
    { href: "/settings", title: t("profile") },
    { href: "/settings/security", title: t("security") },
    { href: "/settings/accounts", title: t("payoutAccounts") },
    { href: "/settings/notifications", title: t("notificationSettings") },
    { href: "/settings/appearance", title: t("appearance") },
    { href: "/settings/advanced", title: t("advanced") },
  ];
  const afterLanguage: MenuItem[] = [
    { href: "/help", title: t("help") },
    { href: "/disclaimer", title: t("disclaimer") },
    { href: "/home?state=0", title: t("simulation") },
  ];

  function signOut() {
    if (session.status !== "signed-in") return;
    void Promise.resolve(session.logout()).then(() => router.push("/"));
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        openOnHover
        closeDelay={150}
        className={AVATAR_CLASS}
        aria-label={account("menu")}
      >
        {initial}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={10} className={cn(menuCardClass, "w-[276px]")}>
        <div className="flex items-center gap-2 px-3 py-2">
          <span className={AVATAR_CLASS}>{initial}</span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-medium">{label}</span>
            <span className="block truncate text-xs text-muted-foreground">{detail}</span>
          </span>
        </div>
        {signedIn ? (
          <div className="grid gap-2 px-3 py-2">
            <WalletDetails
              wallet={session.wallet}
              showBalance={open && !ledger}
              mockDevnet={mockDevnet}
              size="sm"
            />
          </div>
        ) : null}
        {beforeLanguage.map((item) => (
          <DropdownMenuItem
            key={item.title}
            className="rounded-lg px-3 py-2"
            render={<Link href={item.href} />}
          >
            {item.title}
          </DropdownMenuItem>
        ))}
        <AccountLanguage />
        {afterLanguage.map((item) => (
          <DropdownMenuItem
            key={item.title}
            className="rounded-lg px-3 py-2"
            render={<Link href={item.href} />}
          >
            {item.title}
          </DropdownMenuItem>
        ))}
        <div className="px-1 py-1">
          {signedIn ? (
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start"
              type="button"
              disabled={session.pending}
              onClick={signOut}
            >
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
  const orderActive = pathname.startsWith("/history");
  const assetsActive = ["/portfolio", "/deposit", "/withdraw"].some(
    (href) => pathname === href || pathname.startsWith(`${href}/`),
  );

  return (
    <header className="sticky top-0 z-40 flex h-[60px] w-full min-w-0 items-center gap-1.5 border-b border-border bg-background/90 px-3 backdrop-blur-md sm:px-6 lg:gap-4">
      <MobileAppMenu />
      <Link href="/home" aria-label={t("homeLink")} className="shrink-0">
        <Image
          src="/brand/logo-dark.svg"
          alt=""
          width={99}
          height={28}
          className="h-7 w-auto max-[360px]:w-7 max-[360px]:object-cover max-[360px]:object-left"
        />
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
        </NavLink>
        <NavDropdown
          label={t("orders")}
          active={orderActive}
          items={[
            {
              href: "/history?jenis=beli",
              title: t("tradeHistory"),
              description: t("tradeHistoryHint"),
            },
            { href: "/history", title: t("allActivity"), description: t("allActivityHint") },
            {
              href: "/history?jenis=deposit",
              title: t("depositHistory"),
              description: t("depositHistoryHint"),
            },
            {
              href: "/history?jenis=withdraw",
              title: t("withdrawHistory"),
              description: t("withdrawHistoryHint"),
            },
          ]}
        />
      </nav>

      <MarketSearch id="pencarian-global" className="hidden w-full min-w-0 flex-1 lg:block" />

      <div className="ml-auto flex shrink-0 items-center gap-0.5 sm:gap-2 lg:ml-0">
        <Button
          size="sm"
          className="bg-foreground px-2 text-background hover:bg-foreground/90 sm:px-3"
          nativeButton={false}
          render={<Link href="/deposit" />}
        >
          {t("deposit")}
        </Button>
        <NavDropdown
          asset
          summary={<AssetMenuSummary mockDevnet={mockDevnet} ledger={ledger} />}
          label={t("assets")}
          active={assetsActive}
          items={[
            { href: "/portfolio", title: t("assetSummary"), description: t("assetSummaryHint") },
            { href: "/deposit", title: t("deposit"), description: t("depositHint") },
            { href: "/withdraw", title: t("withdraw"), description: t("withdrawHint") },
          ]}
        />
        <NotificationMenu />
        <AvatarMenu mockDevnet={mockDevnet} ledger={ledger} />
      </div>
    </header>
  );
}
