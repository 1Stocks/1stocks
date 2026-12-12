"use client";

import { useState } from "react";
import Link from "next/link";
import { CircleOff, Landmark, Wallet } from "lucide-react";
import { useTranslations } from "next-intl";
import { BackLink } from "@/components/common/back-link";
import { DetailList, DetailRow } from "@/components/common/detail-list";
import { PageHeader } from "@/components/common/page-header";
import { Amount, Choice, Panel } from "@/components/common/product-controls";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { MockIdrxBalance } from "@/features/account/components/wallet-details/components/mock-idrx-balance";
import { useWalletSession, walletSolanaAddress } from "@/features/account/model/use-wallet-session";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatRupiah } from "@/lib/formatters";

export function FundingPage({
  withdrawal = false,
  mockDevnet = false,
}: {
  withdrawal?: boolean;
  mockDevnet?: boolean;
}) {
  const t = useTranslations("depositWithdraw");
  const product = useTranslations("product");
  const copy = useTranslations("flowCopy");
  const locale = useActiveLocale();
  const session = useWalletSession();
  const owner = mockDevnet ? walletSolanaAddress(session) : undefined;
  const [amount, setAmount] = useState(0);
  const [method, setMethod] = useState("va");
  const [bank, setBank] = useState("BCA");
  const title = withdrawal ? t("withdrawTitle") : t("depositTitle");
  const unavailable = withdrawal ? t("withdrawUnavailable") : t("depositUnavailable");
  const detail = withdrawal ? t("withdrawDetail") : t("depositDetail");
  const action = withdrawal ? t("withdrawAction") : t("depositAction");

  return (
    <div className="grid gap-4.5">
      <BackLink href="/home">{t("backHome")}</BackLink>
      <PageHeader title={title} />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Panel>
          <Amount
            label={t("amount")}
            value={amount}
            set={setAmount}
            presets={[100_000, 500_000, 1_000_000, 5_000_000].map((value) => ({
              value,
              label: formatRupiah(value, locale),
            }))}
          />
          {withdrawal ? (
            <DetailList>
              <DetailRow label={t("destination")} value={t("notAvailable")} />
              <DetailRow label={copy("copy.transfer_fee")} value="—" />
              <DetailRow label={copy("copy.received")} value="—" />
            </DetailList>
          ) : (
            <>
              <Choice
                label={t("method")}
                value={method}
                values={[
                  ["va", "Virtual account"],
                  ["qris", "QRIS"],
                ]}
                onValueChange={setMethod}
              />
              {method === "va" && (
                <Choice
                  label="Bank"
                  value={bank}
                  values={["BCA", "BNI", "BRI", "Mandiri"].map((name) => [name, name])}
                  onValueChange={setBank}
                />
              )}
              <DetailList>
                <DetailRow
                  label={copy("copy.amount")}
                  value={amount ? formatRupiah(amount, locale) : "—"}
                  mono
                />
                <DetailRow label={copy("copy.total_paid")} value="—" />
              </DetailList>
            </>
          )}
          <Button type="button" disabled>
            {action}
          </Button>
        </Panel>
        <div className="grid gap-4">
          <Panel title={<h2>{unavailable}</h2>}>
            <Alert variant="warning">
              <CircleOff />
              <AlertDescription>{detail}</AlertDescription>
            </Alert>
            {withdrawal ? (
              <div className="flex flex-wrap gap-2">
                <Button
                  nativeButton={false}
                  variant="outline"
                  render={<Link href="/settings/accounts" />}
                >
                  <Landmark data-icon="inline-start" />
                  {product("payoutAccounts")}
                </Button>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                <Button
                  nativeButton={false}
                  variant="outline"
                  render={<Link href="/history?jenis=deposit" />}
                >
                  {product("depositHistory")}
                </Button>
              </div>
            )}
          </Panel>
          {owner && (
            <Panel
              title={
                <span className="flex items-center gap-2">
                  <Wallet className="size-4" />
                  {product("walletBalance")}
                </span>
              }
            >
              <MockIdrxBalance owner={owner} />
            </Panel>
          )}
        </div>
      </div>
      <Button
        variant="link"
        className="w-fit"
        nativeButton={false}
        render={<Link href="/stocks/aapl" />}
      >
        {t("tryPreview")}
      </Button>
    </div>
  );
}
