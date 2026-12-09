"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatRupiah } from "@/lib/formatters";

const PRESETS = [100_000, 500_000, 1_000_000, 5_000_000] as const;
const MIN_IDR = 50_000;
const MAX_IDR = 100_000_000;
const FEE_BPS = 100;

export function QuickDepositDialog({
  open,
  onOpenChange,
  suggestedIdr,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  suggestedIdr: number | null;
}) {
  const t = useTranslations("buyStock");
  const locale = useActiveLocale();
  const [nominal, setNominal] = useState(
    suggestedIdr && suggestedIdr > 0 ? suggestedIdr : 1_000_000,
  );
  const [method, setMethod] = useState<"va" | "qris">("va");
  const fee = useMemo(() => Math.round((nominal * FEE_BPS) / 10_000), [nominal]);
  const valid = nominal >= MIN_IDR && nominal <= MAX_IDR;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-4 rounded-2xl border-white/12 bg-card p-7 sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle className="text-xl leading-6 font-bold">
            {t("trade.deposit.title")}
          </DialogTitle>
          <DialogDescription className="text-[13px] text-muted-foreground">
            {t("trade.deposit.subtitle")}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-[13.5px] font-semibold">{t("trade.deposit.amount")}</p>
            <p className="text-[11.5px] text-muted-foreground">
              {t("trade.deposit.limits", {
                min: formatRupiah(MIN_IDR, locale),
                max: formatRupiah(MAX_IDR, locale),
              })}
            </p>
          </div>
          <InputGroup className="h-14 rounded-xl border-0 bg-background px-4">
            <InputGroupAddon align="inline-start">
              <InputGroupText>Rp</InputGroupText>
            </InputGroupAddon>
            <InputGroupInput
              inputMode="numeric"
              className="text-2xl font-semibold tabular-nums"
              aria-label={t("trade.deposit.amount")}
              value={new Intl.NumberFormat(locale === "id" ? "id-ID" : "en-US").format(nominal)}
              onChange={(event) => {
                const digits = event.target.value.replace(/\D/g, "");
                setNominal(digits ? Number(digits) : 0);
              }}
            />
          </InputGroup>
          <ToggleGroup
            value={[String(nominal)]}
            onValueChange={(group) => {
              const next = Number(group.at(-1));
              if (PRESETS.some((preset) => preset === next)) setNominal(next);
            }}
            spacing={1}
            variant="outline"
            size="sm"
            aria-label={t("trade.deposit.presets")}
          >
            {PRESETS.map((preset) => (
              <ToggleGroupItem
                key={preset}
                value={String(preset)}
                className="h-9 flex-1 rounded-[9px] text-[12.5px] aria-pressed:border aria-pressed:border-primary aria-pressed:bg-primary/10 aria-pressed:font-semibold aria-pressed:text-primary"
              >
                {formatRupiah(preset, locale)}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <p className="text-[13.5px] font-semibold">{t("trade.deposit.method")}</p>
          <ToggleGroup
            value={[method]}
            onValueChange={(group) => {
              const next = group.at(-1);
              if (next === "va" || next === "qris") setMethod(next);
            }}
            spacing={0}
            className="grid h-11 grid-cols-2 gap-1 rounded-[10px] bg-background p-1"
            aria-label={t("trade.deposit.method")}
          >
            <ToggleGroupItem
              value="va"
              className="h-9 rounded-lg text-[13px] font-medium text-muted-foreground aria-pressed:bg-card aria-pressed:font-semibold aria-pressed:text-foreground"
            >
              {t("trade.deposit.va")}
            </ToggleGroupItem>
            <ToggleGroupItem
              value="qris"
              className="h-9 rounded-lg text-[13px] font-medium text-muted-foreground aria-pressed:bg-card aria-pressed:font-semibold aria-pressed:text-foreground"
            >
              {t("trade.deposit.qris")}
            </ToggleGroupItem>
          </ToggleGroup>
          <div className="grid gap-2 rounded-xl bg-background px-4 py-4 text-sm">
            <p className="text-[12.5px] text-muted-foreground">
              {t("trade.deposit.fee", { fee: formatRupiah(fee, locale) })}
            </p>
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm font-semibold">{t("trade.deposit.total")}</span>
              <span className="font-mono text-lg font-bold tabular-nums">
                {formatRupiah(nominal + fee, locale)}
              </span>
            </div>
          </div>
          <Button
            className="h-12 w-full rounded-xl text-[15px] font-semibold"
            disabled={!valid}
            nativeButton={false}
            render={<Link href={`/deposit?amount=${nominal}`} />}
          >
            {t("trade.deposit.continue")}
          </Button>
          <Button
            variant="link"
            nativeButton={false}
            render={<Link href="/deposit" />}
            className="justify-center"
          >
            {t("trade.deposit.fullPage")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
