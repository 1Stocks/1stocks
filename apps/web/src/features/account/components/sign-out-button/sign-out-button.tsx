"use client";

import type { ComponentProps } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useWalletSession } from "@/features/account/model/use-wallet-session";

type AccountButtonProps = Pick<
  ComponentProps<typeof Button>,
  "variant" | "size" | "shape" | "className"
>;

export function SignOutButton({
  variant = "secondary",
  size = "default",
  shape,
  className,
}: AccountButtonProps) {
  const t = useTranslations("account");
  const session = useWalletSession();
  if (session.status !== "signed-in") return null;
  return (
    <>
      <Button
        variant={variant}
        size={size}
        shape={shape}
        className={className}
        type="button"
        onClick={session.logout}
        disabled={session.pending}
      >
        {session.pending ? t("signingOut") : t("signOut")}
      </Button>
      {session.failed ? <p role="alert">{t("signOutFailed")}</p> : null}
    </>
  );
}
