"use client";

import { useTranslations } from "next-intl";
import { DetailList, DetailRow } from "@/components/common/detail-list";
import { SignInButton } from "@/features/account/components/sign-in-button";
import { SignOutButton } from "@/features/account/components/sign-out-button";
import { WalletDetails } from "@/features/account/components/wallet-details";
import { useWalletSession } from "@/features/account/use-wallet-session";

export function AccountGreeting() {
  const t = useTranslations("account");
  const session = useWalletSession();
  const name = session.status === "signed-in" ? session.google?.name : undefined;
  return name ? t("greeting", { name }) : t("welcome");
}

export function AccountProfile({ security = false }: { security?: boolean }) {
  const t = useTranslations("account");
  const common = useTranslations("common");
  const session = useWalletSession();
  if (session.status !== "signed-in") {
    return (
      <div className="grid justify-items-start gap-3">
        {session.status === "unconfigured" && (
          <p className="text-sm text-muted-foreground">{t("guestAccount")}</p>
        )}
        <SignInButton variant="default" />
      </div>
    );
  }

  return (
    <div className="grid justify-items-start gap-4 text-sm">
      <DetailList>
        {security ? (
          <>
            <DetailRow label={t("signInMethod")} value={session.google ? "Google" : "Privy"} />
            <DetailRow label={t("browserSession")} value={t("active")} />
          </>
        ) : (
          <>
            <DetailRow label={t("name")} value={session.google?.name || common("notAvailable")} />
            <DetailRow
              label={t("googleEmail")}
              value={
                <span className="wrap-anywhere">
                  {session.google?.email || common("notAvailable")}
                </span>
              }
            />
          </>
        )}
      </DetailList>
      <WalletDetails wallet={session.wallet} variant="secondary" />
      <SignOutButton variant="secondary" />
    </div>
  );
}

export function PortfolioWallet() {
  const t = useTranslations("account");
  const session = useWalletSession();
  if (session.status === "signed-in") {
    return <WalletDetails wallet={session.wallet} variant="secondary" showBalance />;
  }
  if (session.status === "unconfigured") {
    return <p className="text-sm text-muted-foreground">{t("guestWallet")}</p>;
  }
  return <SignInButton variant="secondary" />;
}
