"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { Landmark, QrCode } from "lucide-react";
import { BackLink } from "@/components/common/back-link";
import { DetailList, DetailRow } from "@/components/common/detail-list";
import { MascotStatus } from "@/components/common/mascot-status";
import { PageHeader } from "@/components/common/page-header";
import { Amount, Panel } from "@/components/common/product-controls";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { WalletDetails } from "@/features/account/components/wallet-details";
import { SignInButton } from "@/features/account/components/sign-in-button";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatRupiah } from "@/lib/formatters";
import { HttpError } from "@/lib/http-client";
import {
  maxMockDeposit,
  minMockDeposit,
  mockDepositBanks,
  type MockDepositMode,
} from "@/types/mock-deposit.types";

import { useDepositForm } from "./use-deposit-form";

export function DepositForm({
  mode,
  initialAmount,
}: {
  mode: MockDepositMode;
  initialAmount: number;
}) {
  const t = useTranslations("mockDeposit");
  const funding = useTranslations("depositWithdraw");
  const details = useTranslations("tradeDetails");
  const locale = useActiveLocale();
  const {
    amountIdr,
    method,
    bank,
    fees,
    valid,
    canDeposit,
    signedIn,
    embeddedPending,
    pending,
    error,
    submit,
    changeAmount,
    changeMethod,
    changeBank,
  } = useDepositForm(mode, initialAmount);
  const rp = (value: number) => formatRupiah(value, locale);
  const limit = { min: rp(minMockDeposit), max: rp(maxMockDeposit) };
  const methodPicker = [
    { value: "va", label: t("virtualAccount"), Icon: Landmark },
    { value: "qris", label: "QRIS", Icon: QrCode },
  ];

  return (
    <div className="grid gap-4">
      <BackLink href="/home">{funding("backHome")}</BackLink>
      <PageHeader title={funding("depositTitle")} description={t("intro")} />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <Panel>
          <form className="grid gap-4" onSubmit={submit}>
            <Amount
              label={funding("amount")}
              value={amountIdr}
              set={changeAmount}
              warning={amountIdr > 0 && !valid ? t("limits", limit) : undefined}
              presets={[100_000, 500_000, 1_000_000, 5_000_000].map((value) => ({
                value,
                label: rp(value),
              }))}
            />
            <div className="grid gap-2">
              <p id="deposit-method" className="text-sm font-medium">
                {funding("method")}
              </p>
              <ToggleGroup
                value={[method]}
                onValueChange={changeMethod}
                aria-labelledby="deposit-method"
                variant="outline"
                className="grid grid-cols-2"
              >
                {methodPicker.map(({ value, label, Icon }) => (
                  <ToggleGroupItem key={value} value={value} className="w-full">
                    <Icon />
                    {label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </div>
            {method === "va" && (
              <div className="grid gap-2">
                <p id="deposit-bank" className="text-sm font-medium">
                  {t("bank")}
                </p>
                <ToggleGroup
                  value={[bank]}
                  onValueChange={(value) => changeBank(value.at(-1) ?? bank)}
                  aria-labelledby="deposit-bank"
                  className="grid grid-cols-2 gap-2 sm:grid-cols-4"
                >
                  {mockDepositBanks.map((name) => (
                    <ToggleGroupItem
                      key={name}
                      value={name}
                      className="h-14 min-w-0 flex-col gap-1 rounded-lg border border-border px-2 text-xs data-pressed:border-primary data-pressed:bg-primary/10"
                    >
                      <Image
                        src={`/landing/brands/${name.toLowerCase()}.${name === "BRI" ? "png" : "svg"}`}
                        alt=""
                        width={50}
                        height={24}
                        className="h-5 w-12 object-contain"
                      />
                      {name}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
              </div>
            )}
            <DetailList>
              <DetailRow
                label={t("credit")}
                value={amountIdr > 0 ? `${amountIdr.toLocaleString(locale)} IDRX` : "—"}
              />
              <DetailRow label={t("gatewayFee")} value={amountIdr > 0 ? rp(fees.gateway) : "—"} />
              <DetailRow label={t("serviceFee")} value={amountIdr > 0 ? rp(fees.service) : "—"} />
              {mode === "devnet" && (
                <DetailRow label={details("gas")} value={details("sponsored")} />
              )}
              <DetailRow label={t("total")} value={amountIdr > 0 ? rp(fees.total) : "—"} />
            </DetailList>
            {error && (
              <Alert variant="warning">
                <AlertDescription>
                  {t(
                    error instanceof HttpError && error.status === 429
                      ? "rateLimit"
                      : "unavailable",
                  )}
                </AlertDescription>
              </Alert>
            )}
            <Button type="submit" disabled={!valid || !canDeposit || pending}>
              {pending ? t("creating") : t("continue")}
            </Button>
          </form>
          {!canDeposit &&
            (embeddedPending ? (
              <WalletDetails wallet={embeddedPending} />
            ) : signedIn ? (
              <p role="status" className="text-sm">
                {t("requiresWallet")}
              </p>
            ) : (
              <SignInButton />
            ))}
        </Panel>
        <Panel title={t("howItWorks")}>
          <MascotStatus variant="loading-hd" />
          <p className="text-sm text-muted-foreground">{t("testNetwork")}</p>
          <p className="text-sm text-muted-foreground">{t("feesNote")}</p>
        </Panel>
      </div>
    </div>
  );
}
