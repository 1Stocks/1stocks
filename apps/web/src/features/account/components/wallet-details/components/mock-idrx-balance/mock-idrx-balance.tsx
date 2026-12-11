"use client";

import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { formatAtomic } from "@/features/buy-stock/model/quote-display";
import { useActiveLocale } from "@/i18n/use-locale";
import { requestMockDevnetWallet } from "@/services/mock-devnet.service";

export function MockIdrxBalance({ owner }: { owner: string }) {
  const t = useTranslations("demoBuy");
  const locale = useActiveLocale();
  const wallet = useQuery({
    queryKey: ["mock-devnet-wallet", owner],
    queryFn: ({ signal }) => requestMockDevnetWallet(owner, signal),
  });
  if (wallet.isPending) return <p role="status">{t("preparing")}</p>;
  if (wallet.isError) return <p role="alert">{t("unavailable")}</p>;
  return (
    <p role="status">
      {t("idrxBalance", { amount: formatAtomic(wallet.data.balanceAtomic, 2, locale) })}
    </p>
  );
}
