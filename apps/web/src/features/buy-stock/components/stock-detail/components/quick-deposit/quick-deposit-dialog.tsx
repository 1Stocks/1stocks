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
  const fee = useMemo(() => Math.round((nominal * FEE_BPS) / 10_000), [nominal]);
  const valid = nominal >= MIN_IDR && nominal <= MAX_IDR;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("trade.deposit.title")}</DialogTitle>
          <DialogDescription>{t("trade.deposit.subtitle")}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3">
          <p className="text-xs text-muted-foreground">{t("trade.deposit.amount")}</p>
          <InputGroup>
            <InputGroupAddon align="inline-start">
              <InputGroupText>Rp</InputGroupText>
            </InputGroupAddon>
            <InputGroupInput
              inputMode="numeric"
              className="font-mono text-xl tabular-nums"
              aria-label={t("trade.deposit.amount")}
              value={new Intl.NumberFormat(locale === "id" ? "id-ID" : "en-US").format(nominal)}
              onChange={(event) => {
                const digits = event.target.value.replace(/\D/g, "");
                setNominal(digits ? Number(digits) : 0);
              }}
            />
          </InputGroup>
          <p className="text-xs text-muted-foreground">
            {t("trade.deposit.limits", {
              min: formatRupiah(MIN_IDR, locale),
              max: formatRupiah(MAX_IDR, locale),
            })}
          </p>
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
              <ToggleGroupItem key={preset} value={String(preset)}>
                {formatRupiah(preset, locale)}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <div className="grid gap-1 text-sm">
            <div className="flex justify-between gap-3 text-muted-foreground">
              <span>{t("trade.deposit.fee", { percent: FEE_BPS / 100 })}</span>
              <span className="font-mono tabular-nums">{formatRupiah(fee, locale)}</span>
            </div>
            <div className="flex justify-between gap-3 font-medium">
              <span>{t("trade.deposit.total")}</span>
              <span className="font-mono tabular-nums">{formatRupiah(nominal + fee, locale)}</span>
            </div>
          </div>
          <Button
            className="w-full"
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
