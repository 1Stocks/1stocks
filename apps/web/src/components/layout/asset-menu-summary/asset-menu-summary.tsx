"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  BriefcaseBusiness,
  Eye,
  EyeOff,
  History,
  Wallet,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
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
  const nav = useTranslations("navigation");
  const copy = useTranslations("assetMenu");
  const status = useTranslations("demoBuy");
  const locale = useActiveLocale();
  const cash = ledger
    ? portfolio.data?.balanceIdr
    : wallet.data && Number(wallet.data.balanceAtomic) / 100;
  const stockValue = ledger
    ? portfolio.data?.holdings.reduce((sum, row) => sum + row.valueIdr, 0)
    : wallet.data?.holdings.reduce((sum, row) => sum + row.valueIdrx, 0);
  const count = ledger
    ? new Set(portfolio.data?.holdings.map((row) => row.ticker)).size
    : wallet.data?.holdings.length
      ? 1
      : 0;
  const money = (value?: number) =>
    value === undefined
      ? "—"
      : hidden
        ? "••••••"
        : `${formatNumber(value, locale, { maximumFractionDigits: 2 })} IDRX`;
  const unavailable = ledger ? portfolio.isError : wallet.isError;

  return (
    <div className="grid gap-2">
      <div className="grid gap-0.5 rounded-xl border border-border bg-secondary/65 px-3 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground">{t("totalAssets")}</p>
          <Button
            size="icon-xs"
            type="button"
            variant="ghost"
            aria-label={hidden ? t("showBalance") : t("hideBalance")}
            aria-pressed={hidden}
            onClick={() => setHidden(!hidden)}
          >
            {hidden ? <EyeOff /> : <Eye />}
          </Button>
        </div>
        {cash !== undefined && stockValue !== undefined ? (
          <p className="text-xl font-semibold tabular-nums">{money(cash + stockValue)}</p>
        ) : (
          <p className="text-sm text-muted-foreground" role="status">
            {!owner && !ledger
              ? copy("connect")
              : status(unavailable ? "unavailable" : "preparing")}
          </p>
        )}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <DropdownMenuItem
          className="justify-center gap-1.5 rounded-lg bg-primary text-primary-foreground data-highlighted:bg-primary/85 data-highlighted:text-primary-foreground"
          render={<Link href="/deposit" />}
        >
          <ArrowDownToLine className="size-4" />
          {nav("deposit")}
        </DropdownMenuItem>
        <DropdownMenuItem
          className="justify-center gap-1.5 rounded-lg border border-border"
          render={<Link href="/withdraw" />}
        >
          <ArrowUpFromLine className="size-4" />
          {nav("withdraw")}
        </DropdownMenuItem>
      </div>
      <p className="px-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
        {copy("accounts")}
      </p>
      {[
        { title: copy("cash"), subtitle: copy("cashHint"), value: cash, Icon: Wallet },
        {
          title: copy("stocks"),
          subtitle: count ? copy("stocksCount", { count }) : copy("stocksEmpty"),
          value: stockValue,
          Icon: BriefcaseBusiness,
        },
      ].map(({ title, subtitle, value, Icon }) => (
        <DropdownMenuItem
          key={title}
          className="h-auto min-h-12 cursor-pointer gap-2.5 rounded-lg px-2 py-2"
          render={<Link href="/portfolio" />}
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-secondary">
            <Icon className="size-4 text-primary" />
          </span>
          <span className="grid flex-1">
            <span className="font-semibold">{title}</span>
            <span className="text-[11px] text-muted-foreground">{subtitle}</span>
          </span>
          <span className="text-right text-xs font-medium tabular-nums">{money(value)}</span>
        </DropdownMenuItem>
      ))}
      <DropdownMenuItem
        className="gap-2.5 rounded-none border-t border-border px-2 py-2.5 font-medium"
        render={<Link href="/history" />}
      >
        <History className="size-4 text-muted-foreground" />
        {copy("history")}
      </DropdownMenuItem>
    </div>
  );
}
