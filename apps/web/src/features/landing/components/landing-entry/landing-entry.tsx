"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { SignInButton } from "@/features/account/components/sign-in-button";
import { useWalletSession } from "@/features/account/model/use-wallet-session";
import styles from "../../landing.module.css";

export function LandingEntry({ label, icon }: { label?: string; icon?: ReactNode }) {
  const t = useTranslations("landing");
  const { status } = useWalletSession();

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
      <Button className={styles.primaryCta} nativeButton={false} render={<Link href="/home" />}>
        {icon}
        {label ?? t(status === "signed-in" ? "openHome" : "tryDemo")}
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
