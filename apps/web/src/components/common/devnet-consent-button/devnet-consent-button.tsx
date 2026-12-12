"use client";

import type { ReactNode } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useWalletSession } from "@/features/account/model/use-wallet-session";
import { requestDevnetSigner } from "@/services/mock-devnet.service";

export function DevnetConsentButton({
  disabled,
  children,
  confirm,
}: {
  disabled?: boolean;
  children: ReactNode;
  confirm: () => void;
}) {
  const t = useTranslations("tradeDetails");
  const session = useWalletSession();
  const signedIn = session.status === "signed-in" ? session : undefined;
  const owner = signedIn?.embeddedWalletAddress;
  const activate = signedIn?.authorizeDevnet;
  const status = useQuery({
    queryKey: ["devnet-signer", signedIn?.userId, owner],
    enabled: Boolean(signedIn && owner && activate),
    staleTime: 0,
    retry: false,
    queryFn: async ({ signal }) => {
      const token = await signedIn?.getAccessToken();
      if (!owner || !token) throw new Error("wallet-unavailable");
      return requestDevnetSigner(owner, token, signal);
    },
  });
  const consent = useMutation({
    mutationFn: async () => {
      if (!activate) throw new Error("wallet-unavailable");
      await activate();
    },
    onSuccess: () => status.refetch(),
  });

  if (!activate || !owner)
    return (
      <p role="status" className="text-sm text-muted-foreground">
        {t("signerUnavailable")}
      </p>
    );
  if (status.data?.authorized && !status.isError) {
    return (
      <Button
        className="w-full"
        size="xl"
        disabled={disabled || status.isFetching}
        onClick={confirm}
      >
        {children}
      </Button>
    );
  }
  return (
    <div className="grid gap-2">
      {status.isError ? (
        <p role="alert" className="text-sm text-destructive">
          {t("signerUnavailable")}
        </p>
      ) : (
        <p className="text-sm text-muted-foreground">{t("consentBody")}</p>
      )}
      {consent.isError && (
        <p role="alert" className="text-sm text-destructive">
          {t("consentFailed")}
        </p>
      )}
      <Button
        size="xl"
        disabled={disabled || status.isFetching || consent.isPending}
        onClick={() => (status.isError ? void status.refetch() : consent.mutate())}
      >
        {t(status.isError ? "checkAgain" : "activate")}
      </Button>
    </div>
  );
}
