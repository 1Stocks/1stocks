"use client";

import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { DetailList, DetailRow } from "@/components/common/detail-list";
import { useWalletSession, walletSolanaAddress } from "@/features/account/model/use-wallet-session";
import { formatAtomic } from "@/features/buy-stock/model/quote-display";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatNumber } from "@/lib/formatters";
import { requestMockDevnetWallet } from "@/services/mock-devnet.service";

export function MockDevnetHoldings() {
  const owner = walletSolanaAddress(useWalletSession());
  const t = useTranslations("demoBuy");
  const p = useTranslations("portfolio");
  const locale = useActiveLocale();
  const wallet = useQuery({
    queryKey: ["mock-devnet-wallet", owner],
    queryFn: ({ signal }) => requestMockDevnetWallet(owner!, signal),
    enabled: Boolean(owner),
  });
  if (!owner) return <p>{t("wallet")}</p>;
  if (wallet.isPending) return <p role="status">{p("loading")}</p>;
  if (wallet.isError) return <p role="alert">{t("unavailable")}</p>;
  if (!wallet.data.holdings.length) return <p>{t("noMockHoldings")}</p>;
  return (
    <DetailList>
      {wallet.data.holdings.map(({ token, amountAtomic, decimals, valueIdrx }) => (
        <DetailRow
          key={token}
          label={`Apple · ${token}`}
          value={`${formatAtomic(amountAtomic, decimals, locale)} · ${formatNumber(valueIdrx, locale, { maximumFractionDigits: 2 })} IDRX`}
        />
      ))}
    </DetailList>
  );
}
