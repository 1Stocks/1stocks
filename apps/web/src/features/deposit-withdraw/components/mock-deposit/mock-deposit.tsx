"use client";

import { useTranslations } from "next-intl";
import { Landmark, QrCode } from "lucide-react";
import { BackLink } from "@/components/common/back-link";
import { DetailList, DetailRow } from "@/components/common/detail-list";
import { MascotStatus } from "@/components/common/mascot-status";
import { PageHeader } from "@/components/common/page-header";
import { Amount, Choice, Panel } from "@/components/common/product-controls";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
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

import { useMockDeposit } from "./use-mock-deposit";

export function MockDeposit({
  mode,
  initialAmount,
}: {
  mode: MockDepositMode;
  initialAmount: number;
}) {
  const t = useTranslations("mockDeposit");
  const funding = useTranslations("depositWithdraw");
  const locale = useActiveLocale();
  const {
    amountIdr,
    method,
    bank,
    fees,
    valid,
    canDeposit,
    signedIn,
    pending,
    error,
    submit,
    changeAmount,
    changeMethod,
    changeBank,
  } = useMockDeposit(mode, initialAmount);
  const rp = (value: number) => formatRupiah(value, locale);
  const limit = { min: rp(minMockDeposit), max: rp(maxMockDeposit) };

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
            <ToggleGroup
              value={[method]}
              onValueChange={changeMethod}
              aria-label={funding("method")}
              variant="outline"
              className="grid grid-cols-2"
            >
              <ToggleGroupItem value="qris">
                <QrCode />
                QRIS
              </ToggleGroupItem>
              <ToggleGroupItem value="va">
                <Landmark />
                {t("virtualAccount")}
              </ToggleGroupItem>
            </ToggleGroup>
            {method === "va" && (
              <Choice
                label={t("bank")}
                value={bank}
                values={mockDepositBanks.map((name) => [name, name])}
                onValueChange={changeBank}
              />
            )}
            <DetailList>
              <DetailRow
                label={t("credit")}
                value={amountIdr > 0 ? `${amountIdr.toLocaleString(locale)} IDRX` : "—"}
              />
              <DetailRow label={t("gatewayFee")} value={amountIdr > 0 ? rp(fees.gateway) : "—"} />
              <DetailRow label={t("serviceFee")} value={amountIdr > 0 ? rp(fees.service) : "—"} />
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
            (signedIn ? (
              <p role="status" className="text-sm">
                {t("requiresWallet")}
              </p>
            ) : (
              <SignInButton />
            ))}
        </Panel>
        <Panel title={t("howItWorks")}>
          <MascotStatus variant="loading-hd" />
          <p className="text-sm text-muted-foreground">{t("simulationOnly")}</p>
          <p className="text-sm text-muted-foreground">{t("feesNote")}</p>
        </Panel>
      </div>
    </div>
  );
}
