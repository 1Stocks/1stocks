"use client";

import { useTranslations } from "next-intl";
import { HttpError } from "@/lib/http-client";
import { useSolanaBalance } from "@/features/account/model/use-solana-balance";
import { formatAtomic } from "@/features/buy-stock/model/quote-display";
import { useActiveLocale } from "@/i18n/use-locale";

function balanceErrorMessage(error: unknown, t: ReturnType<typeof useTranslations<"errors">>) {
  return error instanceof HttpError && error.code === "RPC_NOT_CONFIGURED"
    ? t("balanceNotConfigured")
    : t("balanceUnavailable");
}

export function WalletBalance({ address }: { address: string }) {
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
