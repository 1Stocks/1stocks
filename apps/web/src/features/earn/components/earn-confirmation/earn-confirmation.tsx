import { useState } from "react";
import { useTranslations } from "next-intl";
import { MascotStatus } from "@/components/common/mascot-status";
import { StockLogo } from "@/components/common/stock-logo";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import styles from "../../earn.module.css";
import { EARN_APY, SHARE_UNITS } from "../../earn.constants";
import type { EarnReview } from "../../model/earn-reducer";
import type { EarnPageState } from "../../use-earn";

export function EarnConfirmation({ earn, review }: { earn: EarnPageState; review: EarnReview }) {
  const t = useTranslations("earn");
  const [accepted, setAccepted] = useState(false);
  const [autoInvest, setAutoInvest] = useState(review.autoInvest);
  const { money, number, percent, selected } = earn;
  const withdrawing = review.mode === "withdraw";
  const title = t(withdrawing ? "withdrawFromEarn" : "action");
  const processing = review.phase === "processing";
  const done = review.phase === "done";
  const amount = review.units / SHARE_UNITS;
  const stock = selected.name;
  const apy = percent(EARN_APY);

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) earn.closeReview();
      }}
    >
      <DialogContent
        showCloseButton={false}
        className={cn(
          styles.surface,
          "max-h-[calc(100dvh-32px)] gap-3 overflow-y-auto rounded-[14px] border border-input p-5 sm:max-w-[420px]",
        )}
      >
        {processing ? (
          <div className="grid justify-items-center gap-3 py-3">
            <Spinner className="size-7 text-primary" />
            <DialogTitle>{t(withdrawing ? "withdrawing" : "saving")}</DialogTitle>
            <DialogDescription className="sr-only">{t("demo")}</DialogDescription>
          </div>
        ) : done ? (
          <div className="grid justify-items-center gap-3 text-center">
            <MascotStatus variant="success" className="size-[104px]" />
            <DialogTitle className="font-serif text-2xl font-normal">
              {t(withdrawing ? "withdrawn" : "saved")}
            </DialogTitle>
            <DialogDescription>
              {t(withdrawing ? "withdrawnDetail" : "savedDetail", {
                amount: number(amount, 8),
                stock,
                apy,
              })}
            </DialogDescription>
            {!withdrawing && autoInvest && (
              <p className="text-xs text-muted-foreground">{t("autoInvestHint")}</p>
            )}
            <Button className="h-12 w-full" onClick={earn.closeReview}>
              {t("done")}
            </Button>
          </div>
        ) : (
          <>
            <DialogTitle className="font-serif text-2xl font-normal">{title}</DialogTitle>
            <DialogDescription className="sr-only">{t("reviewHint")}</DialogDescription>
            <dl className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 text-[13.5px] [&>dd]:text-right [&>dd:not(:first-of-type)]:font-mono [&>dt]:text-muted-foreground">
              <dt>{t("shareLabel")}</dt>
              <dd className="flex items-center justify-end gap-2">
                <StockLogo symbol={selected.symbol} size={20} className="size-5" />
                {stock}
              </dd>
              <dt>{t("amount")}</dt>
              <dd>
                {number(amount, 8)} {t("shareUnit")}
              </dd>
              <dt>{t("estimatedValue")}</dt>
              <dd>{money(amount * selected.price)}</dd>
              {withdrawing ? (
                <>
                  <dt>{t("returns")}</dt>
                  <dd>
                    +{number(selected.returns / SHARE_UNITS, 6)} {t("shareUnit")}
                  </dd>
                </>
              ) : (
                <>
                  <dt>{t("currentApy")}</dt>
                  <dd>{apy}</dd>
                  <dt>{t("monthly")}</dt>
                  <dd>
                    +{number((amount * EARN_APY) / 100 / 12, 6)} {t("shareUnit")}
                  </dd>
                </>
              )}
            </dl>
            {!withdrawing && (
              <>
                <Alert variant="warning">
                  <AlertDescription>
                    <strong>{t("returnWarningTitle")}</strong> {t("returnWarning")}
                  </AlertDescription>
                </Alert>
                <FieldLabel className="flex items-center justify-between gap-3 rounded-[10px] border border-border bg-background p-3">
                  <span className="grid gap-0.5">
                    <span className="font-semibold">{t("autoInvest")}</span>
                    <span className="text-xs font-normal text-muted-foreground">
                      {t(autoInvest ? "autoOnDetail" : "autoOffDetail")}
                    </span>
                  </span>
                  <Switch
                    aria-label={t("autoInvest")}
                    checked={autoInvest}
                    onCheckedChange={setAutoInvest}
                  />
                </FieldLabel>
                <FieldLabel className="items-start gap-2.5 text-[13.5px] font-normal">
                  <Checkbox className="mt-0.5" checked={accepted} onCheckedChange={setAccepted} />
                  {t("acceptRisks")}
                </FieldLabel>
              </>
            )}
            {review.phase === "error" && (
              <Alert variant="warning">
                <AlertDescription>{t("saveError")}</AlertDescription>
              </Alert>
            )}
            <div className="grid grid-cols-2 gap-2.5">
              <Button variant="outline" className="h-12" onClick={earn.closeReview}>
                {t("cancel")}
              </Button>
              <Button
                className="h-12 disabled:bg-primary/45 disabled:text-primary-foreground"
                disabled={!withdrawing && !accepted}
                onClick={() => void earn.confirm(autoInvest)}
              >
                {t("confirm")}
              </Button>
            </div>
          </>
        )}
        <p className="border-t border-border pt-2 text-center text-xs text-muted-foreground">
          {t(earn.wallet.sample ? "demoNotice" : "walletDemoNotice")}
        </p>
      </DialogContent>
    </Dialog>
  );
}
