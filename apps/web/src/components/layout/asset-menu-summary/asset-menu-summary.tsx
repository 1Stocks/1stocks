"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useMockDevnetWallet } from "@/features/account/model/use-mock-devnet-wallet";
import { useWalletSession, walletSolanaAddress } from "@/features/account/model/use-wallet-session";
import { useMockPortfolio } from "@/features/portfolio/use-mock-portfolio";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatNumber } from "@/lib/formatters";

export function AssetMenuSummary({ mockDevnet, ledger }: { mockDevnet: boolean; ledger: boolean }) {
  const session = useWalletSession();
  const owner = mockDevnet ? walletSolanaAddress(session) : undefined;
  const wallet = useMockDevnetWallet(owner);
  const portfolio = useMockPortfolio(ledger);
  const [hidden, setHidden] = useState(false);
  const t = useTranslations("product");
  const demo = useTranslations("demoBuy");
  const locale = useActiveLocale();
  const data = wallet.data;
  const total = ledger
    ? portfolio.data &&
      portfolio.data.balanceIdr +
        portfolio.data.holdings.reduce((sum, holding) => sum + holding.valueIdr, 0)
    : data &&
      Number(data.balanceAtomic) / 100 +
        data.holdings.reduce((sum, holding) => sum + holding.valueIdrx, 0);

  if (!ledger && !owner) return null;
  return (
    <div className="grid gap-1 rounded-lg border border-border bg-secondary p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">{t("totalAssets")}</p>
        <Button
          size="icon-xs"
          type="button"
          variant="ghost"
          aria-label={hidden ? t("showBalance") : t("hideBalance")}
          onClick={() => setHidden(!hidden)}
        >
          {hidden ? <EyeOff /> : <Eye />}
        </Button>
      </div>
      {total !== undefined ? (
        <p className="font-serif text-3xl">
          {hidden ? "••••••" : `${formatNumber(total, locale, { maximumFractionDigits: 2 })} IDRX`}
        </p>
      ) : (
        <p className="text-sm text-muted-foreground" role="status">
          {(ledger ? portfolio.isError : wallet.isError) ? demo("unavailable") : demo("preparing")}
        </p>
      )}
    </div>
  );
}
