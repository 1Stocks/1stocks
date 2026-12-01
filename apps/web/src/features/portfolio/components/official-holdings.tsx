"use client";

import { useTranslations } from "next-intl";
import { useWalletSession } from "@/features/account/use-wallet-session";
import { useOfficialHoldings } from "@/features/portfolio/use-official-holdings";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatDecimalPoint } from "@/lib/formatters";

function Holdings({ address, symbol }: { address: string; symbol: string }) {
  const t = useTranslations("portfolio");
  const locale = useActiveLocale();
  const holdings = useOfficialHoldings(symbol, address);

  if (holdings.isPending) return <p role="status">{t("loading")}</p>;
  if (holdings.isError) return <p role="alert">{t("loadFailed")}</p>;
  if (holdings.data.holdings.length === 0) return <p>{t("empty")}</p>;

  return (
    <ul className="grid w-full gap-2 text-sm">
      {holdings.data.holdings.map((holding) => (
        <li
          key={holding.account}
          className="grid gap-1 border-t border-landing-border py-2 wrap-anywhere"
        >
          <strong>{holding.token}</strong>
          <span>
            {holding.amountDisplay
              ? formatDecimalPoint(holding.amountDisplay, locale)
              : t("atomicUnits", { amount: holding.amountAtomic })}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function OfficialHoldings({ symbol }: { symbol: string }) {
  const t = useTranslations("portfolio");
  const account = useTranslations("account");
  const session = useWalletSession();
  if (
    session.status === "loading" ||
    (session.status === "signed-in" && session.wallet.status === "loading")
  ) {
    return <p role="status">{account("preparingWallet")}</p>;
  }
  if (session.status === "signed-in") {
    if (session.wallet.status === "ready") {
      return (
        <Holdings key={session.wallet.address} address={session.wallet.address} symbol={symbol} />
      );
    }
    return <p>{t("walletNotReady")}</p>;
  }
  return <p>{t("signIn")}</p>;
}
