"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { SignInButton } from "@/features/account/components/sign-in-button";
import { useWalletSession } from "@/features/account/model/use-wallet-session";
import { useAppEntryPath } from "@/features/account/model/use-app-entry-path";
import styles from "../../landing.module.css";

export function LandingEntry({ label, icon }: { label?: string; icon?: ReactNode }) {
  const t = useTranslations("landing");
  const product = useTranslations("product");
  const session = useWalletSession();
  const { status } = session;
  const entry = useAppEntryPath(status === "signed-in" ? session.userId : undefined);

  if (status === "loading" && label) {
    return (
      <Button className={styles.primaryCta} disabled aria-busy="true">
        {icon}
        {label}
      </Button>
    );
  }

  if (status === "signed-in" || status === "unconfigured") {
    return (
      <Button className={styles.primaryCta} nativeButton={false} render={<Link href={entry} />}>
        {icon}
        {label ??
          (entry === "/onboarding/setup"
            ? product("resumeOnboarding")
            : t(status === "signed-in" ? "openHome" : "tryDemo"))}
      </Button>
    );
  }

  return (
    <SignInButton
      className={styles.primaryCta}
      label={label ?? t("welcome.signIn")}
      leadingIcon={
        icon ?? <Image src="/landing/goldify/google-mark.svg" width={16} height={16} alt="" />
      }
    />
  );
}
