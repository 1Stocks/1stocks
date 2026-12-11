"use client";

import { useTranslations } from "next-intl";
import { useWalletSession, walletSolanaAddress } from "@/features/account/model/use-wallet-session";
import { formatAtomic } from "@/features/buy-stock/model/quote-display";
import { useActiveLocale } from "@/i18n/use-locale";
import { useMockDevnetWallet } from "@/features/account/model/use-mock-devnet-wallet";
import { PortfolioHoldings } from "../portfolio-holdings";

export function MockDevnetHoldings() {
  const session = useWalletSession();
  const owner = walletSolanaAddress(session);
  const t = useTranslations("demoBuy");
  const p = useTranslations("portfolio");
  const locale = useActiveLocale();
  const wallet = useMockDevnetWallet(owner);
  if (
    session.status === "loading" ||
    (session.status === "signed-in" && session.wallet.status === "loading") ||
    (owner && wallet.isPending)
  ) {
    return <p role="status">{p("loadingDemo")}</p>;
  }
  if (!owner) return <p>{t("wallet")}</p>;
  if (wallet.isError) return <p role="alert">{t("unavailable")}</p>;
  if (!wallet.data?.holdings.length) return <p>{t("noMockHoldings")}</p>;
  return (
    <PortfolioHoldings
      idrx
      holdings={wallet.data.holdings.map(({ token, amountAtomic, decimals, valueIdrx }) => ({
        token,
        quantity: formatAtomic(amountAtomic, decimals, locale),
        value: valueIdrx,
      }))}
    />
  );
}
