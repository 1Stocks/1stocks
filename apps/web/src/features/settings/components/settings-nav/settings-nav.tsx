"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Bell,
  CircleHelp,
  FileText,
  Landmark,
  LogOut,
  Shield,
  SlidersHorizontal,
  SunMedium,
  UserRound,
} from "lucide-react";
import { useTranslations } from "next-intl";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useWalletSession } from "@/features/account/model/use-wallet-session";
import {
  isSettingsNavActive,
  settingsLinkItems,
  settingsNavItems,
  type SettingsNavId,
} from "@/features/settings/model/settings-nav";
import { cn } from "@/lib/utils";

const icons: Record<SettingsNavId, typeof UserRound> = {
  profile: UserRound,
  security: Shield,
  accounts: Landmark,
  notifications: Bell,
  appearance: SunMedium,
  advanced: SlidersHorizontal,
  help: CircleHelp,
  disclaimer: FileText,
};

function NavLink({ id, href }: { id: SettingsNavId; href: string }) {
  const t = useTranslations("settings.nav");
  const pathname = usePathname() ?? "";
  const active = isSettingsNavActive(pathname, href);
  const Icon = icons[id];
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm whitespace-nowrap",
        active
          ? "bg-secondary font-medium text-foreground"
          : "text-muted-foreground hover:bg-muted hover:text-foreground",
      )}
    >
      <Icon className="size-4" aria-hidden />
      {t(id)}
    </Link>
  );
}

export function SettingsNav() {
  const t = useTranslations("settings");
  const account = useTranslations("account");
  const session = useWalletSession();
  const [confirming, setConfirming] = useState(false);

  if (session.status !== "signed-in") return null;

  return (
    <nav aria-label={t("sections")} className="flex w-full min-w-0 flex-col gap-1">
      <div className="no-scrollbar flex w-full min-w-0 gap-1 overflow-x-auto md:flex-col md:overflow-visible">
        {settingsNavItems.map((item) => (
          <NavLink key={item.id} id={item.id} href={item.href} />
        ))}
        <Separator orientation="vertical" className="mx-1 md:hidden" />
        <Separator className="my-2 hidden md:block" />
        {settingsLinkItems.map((item) => (
          <NavLink key={item.id} id={item.id} href={item.href} />
        ))}
        <Separator orientation="vertical" className="mx-1 md:hidden" />
        <Separator className="my-2 hidden md:block" />
        <Button
          type="button"
          variant="ghost"
          className="shrink-0 justify-start px-3 text-destructive hover:bg-muted hover:text-destructive"
          onClick={() => setConfirming(true)}
        >
          <LogOut aria-hidden />
          {account("signOut")}
        </Button>
      </div>
      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogTitle>{t("signOut.title")}</AlertDialogTitle>
            <AlertDialogDescription>{t("signOut.body")}</AlertDialogDescription>
          </AlertDialogHeader>
          {session.failed ? <p role="alert">{account("signOutFailed")}</p> : null}
          <AlertDialogFooter>
            <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={session.pending}
              onClick={() => void Promise.resolve(session.logout())}
            >
              {session.pending ? account("signingOut") : account("signOut")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </nav>
  );
}
