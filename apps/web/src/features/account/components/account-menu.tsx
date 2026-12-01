"use client";

import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { HttpError } from "@/lib/http-client";
import { intlTag } from "@/lib/formatters";
import { useSolanaBalance } from "@/features/account/use-solana-balance";
import { formatAtomic } from "@/features/buy-stock/quote-display";
import { useActiveLocale } from "@/i18n/use-locale";
import { type Wallet, useWalletSession } from "../use-wallet-session";

export function SignInControl({
  className,
  label,
  pendingLabel,
  showError = true,
}: {
  className: string;
  label?: string;
  pendingLabel?: string;
  showError?: boolean;
}) {
  const t = useTranslations("account");
  const session = useWalletSession();
  const buttonLabel = label ?? t("signInWithGoogle");
  const pending = pendingLabel ?? t("connectingGoogle");

  switch (session.status) {
    case "loading":
      return <p role="status">{t("checkingSession")}</p>;
    case "misconfigured":
      return <p role="alert">{t("misconfigured")}</p>;
    case "unavailable":
      return (
        <>
          <p role="alert">{t("signInUnavailable")}</p>
          <button className={className} type="button" onClick={() => window.location.reload()}>
            {t("reload")}
          </button>
        </>
      );
    case "signed-out":
      return (
        <>
          <button
            className={className}
            type="button"
            onClick={session.login}
            disabled={session.pending}
          >
            {session.pending ? pending : buttonLabel}
          </button>
          {showError && session.failed && <p role="alert">{t("googleFailed")}</p>}
        </>
      );
    case "signed-in":
    case "unconfigured":
      return null;
    default: {
      const unreachable: never = session;
      return unreachable;
    }
  }
}

function balanceErrorMessage(error: unknown, t: ReturnType<typeof useTranslations<"errors">>) {
  return error instanceof HttpError && error.code === "RPC_NOT_CONFIGURED"
    ? t("balanceNotConfigured")
    : t("balanceUnavailable");
}

function PublicBalance({ address }: { address: string }) {
  const t = useTranslations("account");
  const errors = useTranslations("errors");
  const locale = useActiveLocale();
  const balance = useSolanaBalance(address);
  if (balance.isPending) return <p role="status">{t("loadingDevnetBalance")}</p>;
  if (balance.isError) return <p role="alert">{balanceErrorMessage(balance.error, errors)}</p>;
  return (
    <p role="status">
      {t("devnetBalance", { amount: formatAtomic(balance.data.lamports, 9, locale) })}
    </p>
  );
}

export function AccountMenu({ buttonClass }: { buttonClass: string }) {
  const t = useTranslations("account");
  const locale = useActiveLocale();
  const session = useWalletSession();
  const [open, setOpen] = useState(false);
  const signedIn = session.status === "signed-in";
  const label = signedIn
    ? session.google?.name || session.google?.email || t("accountFallback")
    : t("menu");

  return (
    <details className="relative text-sm" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary
        aria-label={t("menu")}
        className="flex min-h-11 cursor-pointer list-none items-center gap-2.5 rounded-[10px] border border-solid border-landing-border bg-landing-card px-2.5 py-1.5 hover:bg-landing-badge"
      >
        <span
          aria-hidden="true"
          className="grid size-8 shrink-0 place-items-center rounded-full bg-landing-badge text-landing-accent"
        >
          {label.slice(0, 1).toLocaleUpperCase(intlTag(locale))}
        </span>
        <span className="min-w-0">
          <span className="block max-w-36 truncate font-medium lg:max-w-full">{label}</span>
          <span className="hidden truncate text-xs text-landing-muted lg:block">
            {signedIn ? session.google?.email || t("activeSession") : t("purchasePreview")}
          </span>
        </span>
      </summary>
      <div className="absolute top-full right-0 z-10 mt-2 grid w-[min(285px,calc(100vw-32px))] gap-3 rounded-[10px] border border-solid border-landing-border bg-landing-card p-3 shadow-lg lg:inset-[auto_auto_100%_0] lg:mt-0 lg:mb-2">
        {session.status === "unconfigured" && <p>{t("guestPreview")}</p>}
        <SignInControl className={buttonClass} />
        {signedIn && (
          <>
            <WalletDetails wallet={session.wallet} buttonClass={buttonClass} showBalance={open} />
            <SignOutControl className={buttonClass} />
          </>
        )}
        <Link href="/settings" className="text-landing-accent hover:underline">
          {t("accountSettings")}
        </Link>
        <Link href="/" className="text-landing-muted hover:underline">
          {t("backHome")}
        </Link>
      </div>
    </details>
  );
}

export function WalletDetails({
  wallet,
  buttonClass,
  showBalance = false,
}: {
  wallet: Wallet;
  buttonClass: string;
  showBalance?: boolean;
}) {
  const t = useTranslations("account");
  const common = useTranslations("common");
  if (wallet.status === "loading") return <p role="status">{t("preparingWallet")}</p>;
  if (wallet.status === "unavailable") {
    return (
      <>
        <p role="alert">{t("walletUnavailable")}</p>
        <button className={buttonClass} type="button" onClick={wallet.retry}>
          {common("tryAgain")}
        </button>
      </>
    );
  }
  if (wallet.status !== "ready") {
    const unreachable: never = wallet;
    return unreachable;
  }
  return (
    <>
      <dl>
        <dt className="text-landing-muted">{t("publicAddress")}</dt>
        <dd className="mt-1! wrap-anywhere">
          <code>{wallet.address}</code>
        </dd>
      </dl>
      {showBalance && <PublicBalance key={wallet.address} address={wallet.address} />}
    </>
  );
}

export function SignOutControl({ className }: { className: string }) {
  const t = useTranslations("account");
  const session = useWalletSession();
  if (session.status !== "signed-in") return null;
  return (
    <>
      <button
        className={className}
        type="button"
        onClick={session.logout}
        disabled={session.pending}
      >
        {session.pending ? t("signingOut") : t("signOut")}
      </button>
      {session.failed && <p role="alert">{t("signOutFailed")}</p>}
    </>
  );
}
