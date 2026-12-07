"use client";

import { useTranslations } from "next-intl";
import { StockLogo } from "@/components/common/stock-logo";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Empty, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { Skeleton } from "@/components/ui/skeleton";
import { useWalletSession } from "@/features/account/model/use-wallet-session";
import { usePortfolio } from "@/features/portfolio/use-portfolio";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatDecimalPoint } from "@/lib/formatters";

function HoldingSkeleton({ label }: { label: string }) {
  return (
    <div role="status" className="grid w-full gap-2">
      <span className="sr-only">{label}</span>
      <Skeleton className="h-14 w-full" />
      <Skeleton className="h-14 w-full" />
    </div>
  );
}

function Holdings({ address, symbol }: { address: string; symbol: string }) {
  const t = useTranslations("portfolio");
  const locale = useActiveLocale();
  const holdings = usePortfolio(symbol, address);

  if (holdings.isPending) return <HoldingSkeleton label={t("loading")} />;
  if (holdings.isError) {
    return (
      <Alert variant="destructive">
        <AlertDescription>{t("loadFailed")}</AlertDescription>
      </Alert>
    );
  }
  if (holdings.data.holdings.length === 0) {
    return (
      <Empty className="w-full border">
        <EmptyHeader>
          <EmptyTitle>{t("empty")}</EmptyTitle>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <ItemGroup className="w-full">
      {holdings.data.holdings.map((holding) => (
        <Item key={holding.account} variant="outline" role="listitem">
          <ItemMedia>
            <StockLogo symbol={holding.token} />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{holding.token}</ItemTitle>
            <ItemDescription>
              {holding.amountDisplay
                ? formatDecimalPoint(holding.amountDisplay, locale)
                : t("atomicUnits", { amount: holding.amountAtomic })}
            </ItemDescription>
          </ItemContent>
        </Item>
      ))}
    </ItemGroup>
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
    return <HoldingSkeleton label={account("preparingWallet")} />;
  }
  if (session.status === "signed-in") {
    if (session.wallet.status === "ready") {
      if (session.wallet.chain !== "solana") return <p>{t("solanaHoldingsOnly")}</p>;
      return (
        <Holdings key={session.wallet.address} address={session.wallet.address} symbol={symbol} />
      );
    }
    return <p>{t("walletNotReady")}</p>;
  }
  return <p>{t("signIn")}</p>;
}
