"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { SignInButton } from "@/features/account/components/sign-in-button";
import { useWalletSession } from "@/features/account/model/use-wallet-session";

export function SettingsGate({ children }: { children: ReactNode }) {
  const t = useTranslations("account");
  const session = useWalletSession();

  switch (session.status) {
    case "signed-in":
      return children;
    case "loading":
      return <p role="status">{t("checkingSession")}</p>;
    case "unconfigured":
      return <p className="text-sm text-muted-foreground">{t("guestAccount")}</p>;
    case "misconfigured":
      return <p className="text-sm text-muted-foreground">{t("misconfigured")}</p>;
    case "unavailable":
      return (
        <div className="grid justify-items-start gap-3">
          <p className="text-sm text-muted-foreground">{t("signInUnavailable")}</p>
        </div>
      );
    case "signed-out":
      return (
        <div className="grid justify-items-start gap-3">
          <SignInButton />
        </div>
      );
    default: {
      const unreachable: never = session;
      return unreachable;
    }
  }
}
