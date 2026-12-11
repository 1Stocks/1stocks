"use client";

import { useTranslations } from "next-intl";
import { formatAtomic } from "@/features/buy-stock/model/quote-display";
import { useActiveLocale } from "@/i18n/use-locale";
import { useMockDevnetWallet } from "@/features/account/model/use-mock-devnet-wallet";

export function MockIdrxBalance({ owner }: { owner: string }) {
  const t = useTranslations("demoBuy");
  const locale = useActiveLocale();
  const wallet = useMockDevnetWallet(owner);
  if (wallet.isPending) return <p role="status">{t("preparing")}</p>;
  if (wallet.isError) return <p role="alert">{t("unavailable")}</p>;
  return (
    <p role="status">
      {t("idrxBalance", { amount: formatAtomic(wallet.data.balanceAtomic, 2, locale) })}
    </p>
  );
}
