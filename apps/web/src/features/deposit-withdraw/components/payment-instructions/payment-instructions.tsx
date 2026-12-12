"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { type ReactNode } from "react";
import { CircleCheck, Landmark } from "lucide-react";
import { useTranslations } from "next-intl";
import { CountdownBadge } from "@/components/common/countdown-badge";
import { DevnetConsentButton } from "@/components/common/devnet-consent-button";
import { DetailList, DetailRow } from "@/components/common/detail-list";
import { MascotStatus } from "@/components/common/mascot-status";
import { PageHeader } from "@/components/common/page-header";
import { TransactionDetails } from "@/components/common/transaction-details";
import { Panel } from "@/components/common/product-controls";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatNumber, formatRupiah } from "@/lib/formatters";
import {
  mockDepositAmounts,
  type MockDeposit,
  type MockDepositSettlement,
} from "@/types/mock-deposit.types";
import { useDepositDraft } from "../../model/use-deposit-draft";
import { usePaymentInstructions } from "./use-payment-instructions";
import { QrisPreview } from "./qris-preview";
import { DepositSuccessAmount } from "./components/deposit-success-amount";
import { DepositSuccessMark } from "./components/deposit-success-mark";
import styles from "./deposit-status.module.css";

const DevnetConfirm = dynamic(
  () =>
    import("@/features/buy-stock/components/order-review/components/mock-devnet-confirm").then(
      (unit) => unit.MockDevnetConfirm,
    ),
  { ssr: false },
);

export function PaymentInstructions({ fallback }: { fallback: ReactNode }) {
  const saved = useDepositDraft();
  return saved ? <DepositReceipt key={saved.draft.id} {...saved} /> : fallback;
}

function DepositReceipt({
  draft,
  settlement,
}: {
  draft: MockDeposit;
  settlement?: MockDepositSettlement;
}) {
  const t = useTranslations("mockDeposit");
  const details = useTranslations("tradeDetails");
  const demo = useTranslations("demoBuy");
  const locale = useActiveLocale();
  const deposit = usePaymentInstructions(draft, settlement);
  const qris = draft.method === "qris";
  const credit = `${formatNumber(draft.amountIdr, locale)} IDRX`;
  const amounts = mockDepositAmounts(draft.amountIdr, draft.method);
  const total = formatRupiah(amounts.total, locale);
  const blocked = !deposit.walletMatches || deposit.expired;
  const confirming = deposit.walletMatches && (deposit.submit.isPending || deposit.submitted);
  const label = t("confirmDeposit");
  return (
    <div className="mx-auto grid w-full max-w-xl gap-4">
      <PageHeader title={t("instructions")} backHref="/deposit" />
      {deposit.credited ? (
        <Panel className={`bg-(image:--product-glow) text-center ${styles.success}`}>
          <div role="status" className="grid justify-items-center gap-2">
            <DepositSuccessMark />
            <h2 className="font-display text-lg font-semibold">{t("credited")}</h2>
            <DepositSuccessAmount amount={draft.amountIdr} />
            <p className="text-sm text-muted-foreground">{t("creditedHint")}</p>
          </div>
          <DetailList>
            <DetailRow
              label={t("method")}
              value={qris ? "QRIS" : `${t("virtualAccount")} · ${draft.bank}`}
            />
            <DetailRow label={t("reference")} value={draft.id} mono />
            <DetailRow label={t("total")} value={total} />
          </DetailList>
          {deposit.signature && (
            <TransactionDetails>
              <Button
                nativeButton={false}
                variant="link"
                render={
                  <a
                    href={`https://explorer.solana.com/tx/${deposit.signature}?cluster=devnet`}
                    target="_blank"
                    rel="noreferrer"
                  />
                }
              >
                {demo("explorer")}
              </Button>
            </TransactionDetails>
          )}
          <div className="grid gap-2 sm:grid-cols-2">
            <Button nativeButton={false} render={<Link href="/home" />}>
              {t("viewBalance")}
            </Button>
            <Button
              nativeButton={false}
              variant="outline"
              render={<Link href="/history?jenis=deposit" />}
            >
              {t("viewHistory")}
            </Button>
          </div>
        </Panel>
      ) : (
        <Panel title={t(qris ? "qrisTitle" : "vaTitle")}>
          <DetailList>
            <DetailRow
              label={t("total")}
              value={<span className="text-xl font-semibold tabular-nums">{total}</span>}
            />
            {!confirming && !deposit.expired && (
              <DetailRow
                label={t("expires")}
                value={<CountdownBadge expiresAt={draft.expiresAt} />}
              />
            )}
          </DetailList>
          {!confirming &&
            !deposit.expired &&
            (qris ? (
              <QrisPreview reference={draft.id} />
            ) : (
              <div className="grid gap-2 rounded-lg border border-border bg-secondary/65 p-4">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Landmark className="size-4 text-primary" />
                  {draft.bank} · {t("virtualAccount")}
                </div>
                <p className="text-xs text-muted-foreground">{t("bankPreview")}</p>
                <p className="font-mono text-sm">{draft.id.slice(0, 8).toUpperCase()}</p>
              </div>
            ))}
          <DetailList>
            <DetailRow label={t("credit")} value={credit} />
          </DetailList>
          <TransactionDetails>
            <DetailList>
              <DetailRow
                label={details("network")}
                value={draft.transaction ? "Solana Devnet" : details("demoNetwork")}
              />
              {draft.owner && (
                <DetailRow
                  label={details("wallet")}
                  value={<span className="break-all">{draft.owner}</span>}
                  mono
                />
              )}
              <DetailRow label={t("gatewayFee")} value={formatRupiah(amounts.gateway, locale)} />
              <DetailRow label={t("serviceFee")} value={formatRupiah(amounts.service, locale)} />
              {draft.transaction && (
                <DetailRow label={details("gas")} value={details("sponsored")} />
              )}
            </DetailList>
          </TransactionDetails>
          {confirming && !deposit.failed && !deposit.statusError && (
            <div
              role="status"
              className="grid gap-3 rounded-xl border border-border bg-secondary/50 p-4"
            >
              <div className="flex items-center gap-3 text-sm font-semibold">
                <MascotStatus variant="loading-hd" className="size-12" />
                {t(deposit.submitted ? "pending" : "confirming")}
              </div>
              <ol className="grid gap-2 text-xs">
                <li className="flex items-center gap-2">
                  <CircleCheck className="size-4 text-primary" />
                  {t("stageRequested")}
                </li>
                <li aria-current="step" className="flex items-center gap-2">
                  <span
                    aria-hidden
                    className="size-2 rounded-full bg-primary motion-safe:animate-pulse"
                  />
                  {t("stageProcessing")}
                </li>
                <li className="text-muted-foreground">{t("stageCredited")}</li>
              </ol>
              <div aria-hidden className="h-1 overflow-hidden rounded-full bg-border">
                <div className={`h-full w-2/5 rounded-full bg-primary ${styles.progress}`} />
              </div>
            </div>
          )}
          {(!deposit.walletMatches ||
            deposit.failed ||
            deposit.statusError ||
            (!deposit.submitted && (deposit.expired || deposit.submit.isError))) && (
            <Alert variant="warning">
              <AlertDescription>
                {t(
                  !deposit.walletMatches
                    ? "walletMismatch"
                    : deposit.failed
                      ? "failed"
                      : deposit.expired
                        ? "expired"
                        : "unavailable",
                )}
              </AlertDescription>
            </Alert>
          )}
          {deposit.walletMatches && deposit.statusError && (
            <Button type="button" variant="outline" onClick={() => void deposit.retryStatus()}>
              {t("retryStatus")}
            </Button>
          )}
          {deposit.failed || (deposit.expired && !confirming) ? (
            <Button nativeButton={false} render={<Link href="/deposit" />}>
              {t("newDeposit")}
            </Button>
          ) : (
            !deposit.submitted &&
            (draft.transaction && deposit.managed ? (
              <DevnetConsentButton
                disabled={blocked || confirming}
                confirm={() => deposit.submit.mutate(undefined)}
              >
                {label}
              </DevnetConsentButton>
            ) : draft.transaction ? (
              <DevnetConfirm
                disabled={blocked || confirming}
                confirm={(sign) => deposit.submit.mutate(sign)}
              >
                {label}
              </DevnetConfirm>
            ) : (
              <Button
                disabled={blocked || confirming}
                onClick={() => deposit.submit.mutate(undefined)}
              >
                {label}
              </Button>
            ))
          )}
        </Panel>
      )}
    </div>
  );
}
