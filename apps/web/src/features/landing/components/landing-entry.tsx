"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { SignInButton } from "@/features/account/components/sign-in-button";
import { useWalletSession } from "@/features/account/use-wallet-session";

const entryStyle =
  "inline-flex cursor-pointer items-center justify-center rounded-full border-0 bg-landing-accent px-4 text-center font-medium text-landing-action no-underline hover:bg-landing-accent-hover disabled:cursor-wait disabled:opacity-70";

export function LandingEntry({ compact = false }: { compact?: boolean }) {
  const t = useTranslations("landing");
  const { status } = useWalletSession();
  const className = compact
    ? `${entryStyle} min-h-10 min-w-[110px] text-sm/5 lg:min-h-[38px]`
    : `${entryStyle} min-h-12 w-full text-[15px]/5 sm:w-[220px]`;

  if (status === "signed-in" || status === "unconfigured") {
    return (
      <Link className={className} href="/home">
        {status === "signed-in" ? t("openHome") : compact ? t("tryDemo") : t("tryPreview")}
      </Link>
    );
  }

  if (compact && status !== "signed-out") {
    return (
      <a className={className} href="#mulai">
        {t("signIn")}
      </a>
    );
  }

  return (
    <SignInButton
      variant="default"
      size={compact ? "default" : "lg"}
      shape="pill"
      className={className}
      label={t("signIn")}
      pendingLabel={compact ? t("loading") : undefined}
      showError={!compact}
    />
  );
}
