"use client";

import type { ComponentProps, ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useWalletSession } from "@/features/account/model/use-wallet-session";

type AccountButtonProps = Pick<
  ComponentProps<typeof Button>,
  "variant" | "size" | "shape" | "className"
>;

export function SignInButton({
  variant = "default",
  size = "default",
  shape,
  className,
  label,
  leadingIcon,
  pendingLabel,
  showError = true,
}: AccountButtonProps & {
  label?: ReactNode;
  leadingIcon?: ReactNode;
  pendingLabel?: string;
  showError?: boolean;
}) {
  const t = useTranslations("account");
  const session = useWalletSession();
  const buttonLabel = label ?? t("signIn");
  const pending = pendingLabel ?? t("openingSignIn");

  switch (session.status) {
    case "loading":
      return <p role="status">{t("checkingSession")}</p>;
    case "misconfigured":
      return <p role="alert">{t("misconfigured")}</p>;
    case "unavailable":
      return (
        <>
          <p role="alert">{t("signInUnavailable")}</p>
          <Button
            variant={variant}
            size={size}
            shape={shape}
            className={className}
            type="button"
            onClick={() => window.location.reload()}
          >
            {t("reload")}
          </Button>
        </>
      );
    case "signed-out":
      return (
        <>
          <Button
            variant={variant}
            size={size}
            shape={shape}
            className={className}
            type="button"
            onClick={session.login}
            disabled={session.pending}
          >
            {session.pending ? (
              pending
            ) : (
              <>
                {leadingIcon}
                {buttonLabel}
              </>
            )}
          </Button>
          {showError && session.failed ? <p role="alert">{t("signInFailed")}</p> : null}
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
