"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { type ReactNode } from "react";
import { Landmark, QrCode } from "lucide-react";
import { useTranslations } from "next-intl";
import { CountdownBadge } from "@/components/common/countdown-badge";
import { DetailList, DetailRow } from "@/components/common/detail-list";
import { MascotStatus } from "@/components/common/mascot-status";
import { PageHeader } from "@/components/common/page-header";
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
import { useMockDepositInstructions } from "./use-mock-deposit-instructions";

const DevnetConfirm = dynamic(
  () =>
    import("@/features/buy-stock/components/order-review/components/mock-devnet-confirm").then(
      (unit) => unit.MockDevnetConfirm,
    ),
  { ssr: false },
);

export function MockDepositInstructions({ fallback }: { fallback: ReactNode }) {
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
  const locale = useActiveLocale();
  const deposit = useMockDepositInstructions(draft, settlement);
  const qris = draft.method === "qris";
  const credit = `${formatNumber(draft.amountIdr, locale)} IDRX`;
  const total = formatRupiah(mockDepositAmounts(draft.amountIdr, draft.method).total, locale);
  const blocked = !deposit.walletMatches || deposit.expired;
  const confirming = deposit.walletMatches && (deposit.submit.isPending || deposit.submitted);
  const label = t(draft.transaction ? "simulateDevnet" : "simulate");
  return (
    <div className="mx-auto grid w-full max-w-xl gap-4">
      <PageHeader title={t("instructions")} backHref="/deposit" />
      {deposit.credited ? (
        <Panel className="text-center">
          <div role="status" className="grid justify-items-center gap-2">
            <MascotStatus variant="success" />
            <h2 className="font-display text-lg font-semibold">{t("credited")}</h2>
            <p className="font-mono text-xl tabular-nums">{credit}</p>
          </div>
          <Button nativeButton={false} render={<Link href="/home" />}>
            {t("viewBalance")}
          </Button>
        </Panel>
      ) : (
        <Panel title={t(qris ? "qrisTitle" : "vaTitle")} description={t("simulationOnly")}>
          <div className="grid justify-items-center gap-3 rounded-xl border border-border bg-secondary p-5 text-center">
            {qris ? (
              <>
                <QrCode className="size-24 rounded-md bg-white p-2 text-black" aria-hidden />
                <p className="text-sm font-semibold">QRIS · DEMO</p>
              </>
            ) : (
              <>
                <Landmark className="size-8 text-primary" aria-hidden />
                <p className="text-sm font-semibold">{draft.bank}</p>
                <p className="font-mono text-sm select-all">
                  DEMO-{draft.bank?.toUpperCase()}-{draft.id.slice(0, 8).toUpperCase()}
                </p>
              </>
            )}
          </div>
          <DetailList>
            <DetailRow label={t("total")} value={total} />
            <DetailRow label={t("credit")} value={credit} />
            {!confirming && !deposit.expired && (
              <DetailRow
                label={t("expires")}
                value={<CountdownBadge expiresAt={draft.expiresAt} />}
              />
            )}
          </DetailList>
          {confirming && !deposit.failed && !deposit.statusError && (
            <div role="status" className="flex items-center gap-3 text-sm">
              <MascotStatus variant="loading-hd" className="size-12" />
              {t(deposit.submitted ? "pending" : "confirming")}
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
            (draft.transaction ? (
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
