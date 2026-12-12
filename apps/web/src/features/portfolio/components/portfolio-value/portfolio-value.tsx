"use client";

import { useTranslations } from "next-intl";
import { DetailList, DetailRow } from "@/components/common/detail-list";
import { TransactionDetails } from "@/components/common/transaction-details";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SignInButton } from "@/features/account/components/sign-in-button";
import { WalletDetails } from "@/features/account/components/wallet-details";
import { useMockDevnetWallet } from "@/features/account/model/use-mock-devnet-wallet";
import { useWalletSession, walletSolanaAddress } from "@/features/account/model/use-wallet-session";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatNumber, formatRupiah } from "@/lib/formatters";
import { useMockPortfolio } from "../../use-mock-portfolio";

export function PortfolioValue({ source }: { source: "mock-devnet" | "ledger" }) {
  const t = useTranslations("portfolio");
  const demo = useTranslations("demoBuy");
  const locale = useActiveLocale();
  const session = useWalletSession();
  const ledger = source === "ledger";
  const owner = ledger ? undefined : walletSolanaAddress(session);
  const chain = useMockDevnetWallet(owner);
  const mock = useMockPortfolio(ledger);
  const data = ledger ? mock.data : chain.data;
  const pending = ledger ? mock.isPending : Boolean(owner && chain.isPending);
  const error = ledger ? mock.isError : chain.isError;
  const cash = ledger ? mock.data?.balanceIdr : Number(chain.data?.balanceAtomic) / 100;
  const holdings = ledger
    ? (mock.data?.holdings ?? []).map(({ token, valueIdr }) => ({ token, value: valueIdr }))
    : (chain.data?.holdings ?? []).map(({ token, valueIdrx }) => ({ token, value: valueIdrx }));
  const stocks = holdings.reduce((sum, row) => sum + row.value, 0);
  const colors = ["var(--primary)", "var(--info)", "var(--warning)"];
  const allocation = holdings.map((row, index) => ({
    ...row,
    color: colors[index % colors.length],
    share: stocks > 0 ? row.value / stocks : 0,
  }));
  const segments: string[] = [];
  let lower = 0;
  for (const { share, color } of allocation) {
    const upper = lower + share * 100;
    segments.push(`${color} ${lower}% ${upper}%`);
    lower = upper;
  }
  const format = (amount: number) =>
    ledger
      ? formatRupiah(amount, locale, { maximumFractionDigits: 2 })
      : `${formatNumber(amount, locale, { maximumFractionDigits: 2 })} IDRX`;

  return (
    <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
      <Card className="border border-border bg-(image:--product-glow)">
        <CardHeader>
          <CardTitle>
            <h2>{t("netValue")}</h2>
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          {data && cash !== undefined ? (
            <>
              <div>
                <p className="text-3xl font-semibold tracking-tight tabular-nums sm:text-4xl">
                  {format(stocks)}
                </p>
                {!ledger && (
                  <p className="mt-1 text-xs text-muted-foreground">{t("devnetValuation")}</p>
                )}
              </div>
              <DetailList className="grid-cols-2">
                <DetailRow label={t("cashAvailable")} value={format(cash)} mono />
                <DetailRow label={t("totalIncludingCash")} value={format(cash + stocks)} mono />
              </DetailList>
            </>
          ) : pending ? (
            <p role="status">{t("loadingDemo")}</p>
          ) : error ? (
            <p role="alert">{t("loadDemoFailed")}</p>
          ) : (
            <p>{demo("wallet")}</p>
          )}
          {!ledger &&
            (session.status === "signed-in" ? (
              <TransactionDetails>
                <WalletDetails wallet={session.wallet} />
              </TransactionDetails>
            ) : (
              <SignInButton variant="secondary" className="w-fit" />
            ))}
        </CardContent>
      </Card>
      <Card className="border border-border">
        <CardHeader>
          <CardTitle>
            <h2>{t("allocationTitle")}</h2>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {stocks > 0 ? (
            <div className="grid items-center gap-4 sm:grid-cols-[7rem_minmax(0,1fr)]">
              <div
                aria-hidden
                className="relative mx-auto size-28 rounded-full"
                style={{ backgroundImage: `conic-gradient(${segments.join(", ")})` }}
              >
                <span className="absolute inset-3 rounded-full bg-card" />
              </div>
              <ul className="grid min-w-0 gap-2 text-sm">
                {allocation.map(({ token, color, share }) => (
                  <li key={token} className="flex items-center justify-between gap-2.5">
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        aria-hidden
                        className="size-2.5 rounded-full"
                        style={{ backgroundColor: color }}
                      />
                      <span className="truncate">{token}</span>
                    </span>
                    <span className="text-muted-foreground tabular-nums">
                      {formatNumber(share * 100, locale, { maximumFractionDigits: 1 })}%
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              {pending ? t("loadingDemo") : t("allocationEmpty")}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
