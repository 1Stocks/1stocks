"use client";

import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { intlTag } from "@/lib/formatters";
import { useActiveLocale } from "@/i18n/use-locale";
import { SignInButton } from "@/features/account/components/sign-in-button";
import { SignOutButton } from "@/features/account/components/sign-out-button";
import { WalletDetails } from "@/features/account/components/wallet-details";
import { useWalletSession } from "@/features/account/model/use-wallet-session";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";

function AccountActions({ open }: { open: boolean }) {
  const t = useTranslations("account");
  const session = useWalletSession();
  const signedIn = session.status === "signed-in";
  return (
    <div className="grid gap-2 px-1.5 py-1">
      {session.status === "unconfigured" ? <p>{t("guestPreview")}</p> : null}
      <SignInButton variant="default" size="sm" className="w-full" />
      {signedIn ? (
        <>
          <WalletDetails
            wallet={session.wallet}
            showBalance={open}
            variant="secondary"
            size="sm"
            className="w-full"
          />
          <SignOutButton variant="secondary" size="sm" className="w-full" />
        </>
      ) : null}
    </div>
  );
}

export function NavUser() {
  const t = useTranslations("account");
  const locale = useActiveLocale();
  const session = useWalletSession();
  const [open, setOpen] = useState(false);
  const signedIn = session.status === "signed-in";
  const email = signedIn ? session.email || session.google?.email : undefined;
  const label = signedIn ? session.google?.name || email || t("accountFallback") : t("menu");
  const detail = signedIn ? email || t("activeSession") : t("purchasePreview");
  const initial = label.slice(0, 1).toLocaleUpperCase(intlTag(locale));

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu open={open} onOpenChange={setOpen}>
          <DropdownMenuTrigger render={<SidebarMenuButton size="lg" aria-label={t("menu")} />}>
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-sidebar-accent text-sm font-medium text-primary">
              {initial}
            </span>
            <span className="grid min-w-0 flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
              <span className="truncate text-sm font-medium">{label}</span>
              <span className="truncate text-xs text-muted-foreground">{detail}</span>
            </span>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" className="w-72! max-w-[calc(100vw-2rem)]">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="font-normal">
                <span className="block truncate text-sm font-medium">{label}</span>
                <span className="block truncate text-xs text-muted-foreground">{detail}</span>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <AccountActions open={open} />
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem render={<Link href="/settings" />}>
                {t("accountSettings")}
              </DropdownMenuItem>
              <DropdownMenuItem render={<Link href="/" />}>{t("backHome")}</DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
