"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { SignInButton } from "@/features/account/components/sign-in-button";
import { useWalletSession } from "@/features/account/model/use-wallet-session";

function EntryLink({ compact, label }: { compact: boolean; label: string }) {
  return (
    <Button
      shape="pill"
      size={compact ? "default" : "xl"}
      className={compact ? "min-w-[110px]" : "w-full sm:w-[220px]"}
      nativeButton={false}
      render={<Link href="/home" />}
    >
      {label}
    </Button>
  );
}

function EntrySignIn({ compact }: { compact: boolean }) {
  const t = useTranslations("landing");
  return (
    <SignInButton
      variant="default"
      size={compact ? "default" : "xl"}
      shape="pill"
      className={compact ? "min-w-[110px]" : "w-full sm:w-[220px]"}
      label={t("signIn")}
      pendingLabel={compact ? t("loading") : undefined}
      showError={!compact}
    />
  );
}

export function LandingEntry({ compact = false }: { compact?: boolean }) {
  const t = useTranslations("landing");
  const { status } = useWalletSession();

  switch (status) {
    case "signed-in":
      return <EntryLink compact={compact} label={t("openHome")} />;
    case "unconfigured":
      return <EntryLink compact={compact} label={compact ? t("tryDemo") : t("tryPreview")} />;
    case "loading":
    case "misconfigured":
    case "unavailable":
      if (!compact) return <EntrySignIn compact={false} />;
      return (
        <Button
          shape="pill"
          size="default"
          className="min-w-[110px]"
          nativeButton={false}
          render={<a href="#mulai" />}
        >
          {t("signIn")}
        </Button>
      );
    case "signed-out":
      return <EntrySignIn compact={compact} />;
    default: {
      const unreachable: never = status;
      return unreachable;
    }
  }
}
