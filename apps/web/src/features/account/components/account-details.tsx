"use client";

import { useTranslations } from "next-intl";
import { SignInButton } from "@/features/account/components/sign-in-button";
import { SignOutButton } from "@/features/account/components/sign-out-button";
import { WalletDetails } from "@/features/account/components/wallet-details";
import { useWalletSession } from "@/features/account/use-wallet-session";

export function AccountGreeting() {
  const t = useTranslations("account");
  const session = useWalletSession();
  const name = session.status === "signed-in" ? session.google?.name : undefined;
  return (
    <p className="text-xs font-medium tracking-wider text-landing-muted uppercase">
      {name ? t("greeting", { name }) : t("welcome")}
    </p>
  );
}

export function AccountProfile({ security = false }: { security?: boolean }) {
  const t = useTranslations("account");
  const common = useTranslations("common");
  const session = useWalletSession();
  if (session.status !== "signed-in") {
    return (
      <div className="grid justify-items-start gap-3">
        {session.status === "unconfigured" && (
          <p className="text-sm text-landing-muted">{t("guestAccount")}</p>
        )}
        <SignInButton variant="default" />
      </div>
    );
  }

  return (
    <div className="grid justify-items-start gap-4 text-sm">
      <dl className="grid gap-3">
        {security ? (
          <>
            <div>
              <dt className="text-landing-muted">{t("signInMethod")}</dt>
              <dd>{session.google ? "Google" : "Privy"}</dd>
            </div>
            <div>
              <dt className="text-landing-muted">{t("browserSession")}</dt>
              <dd>{t("active")}</dd>
            </div>
          </>
        ) : (
          <>
            <div>
              <dt className="text-landing-muted">{t("name")}</dt>
              <dd>{session.google?.name || common("notAvailable")}</dd>
            </div>
            <div>
              <dt className="text-landing-muted">{t("googleEmail")}</dt>
              <dd className="wrap-anywhere">{session.google?.email || common("notAvailable")}</dd>
            </div>
          </>
        )}
      </dl>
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
  if (session.status === "unconfigured")
    return <p className="text-landing-muted">{t("guestWallet")}</p>;
  return <SignInButton variant="secondary" />;
}
