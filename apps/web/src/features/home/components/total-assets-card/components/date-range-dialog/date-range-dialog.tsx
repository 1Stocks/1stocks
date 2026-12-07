"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  validateCustomDateRange,
  type DateRangeValidationError,
} from "@/features/home/model/date-range";
import type { DateRangePreset } from "@/types/home.types";

const QUICK_PRESETS: readonly Exclude<DateRangePreset, "custom" | "24h">[] = [
  "7d",
  "30d",
  "90d",
  "1y",
];

export function DateRangeDialog({
  open,
  onOpenChange,
  initialFrom,
  initialTo,
  onSelectPreset,
  onApplyCustom,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialFrom: string;
  initialTo: string;
  onSelectPreset: (preset: Exclude<DateRangePreset, "custom">) => void;
  onApplyCustom: (from: string, to: string) => void;
}) {
  const t = useTranslations("home");
  const [from, setFrom] = useState(initialFrom);
  const [to, setTo] = useState(initialTo);
  const [errorKey, setErrorKey] = useState<DateRangeValidationError | null>(null);

  function handleApply() {
    const check = validateCustomDateRange(from, to);
    if (!check.valid) {
      setErrorKey(check.error);
      return;
    }
    setErrorKey(null);
    onApplyCustom(from, to);
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border-border bg-card sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("dateRange.title")}</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-1">
          <div className="flex flex-wrap gap-2">
            {QUICK_PRESETS.map((preset) => (
              <Button
                key={preset}
                type="button"
                variant="outline"
                size="sm"
                className="rounded-full border-border bg-background/50 text-xs"
                onClick={() => {
                  setErrorKey(null);
                  onSelectPreset(preset);
                  onOpenChange(false);
                }}
              >
                {t(`dateRange.presets.${preset}`)}
              </Button>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="range-from" className="text-xs text-muted-foreground">
                {t("dateRange.from")}
              </Label>
              <Input
                id="range-from"
                type="date"
                value={from}
                onChange={(e) => {
                  setFrom(e.target.value);
                  setErrorKey(null);
                }}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="range-to" className="text-xs text-muted-foreground">
                {t("dateRange.to")}
              </Label>
              <Input
                id="range-to"
                type="date"
                value={to}
                onChange={(e) => {
                  setTo(e.target.value);
                  setErrorKey(null);
                }}
              />
            </div>
          </div>

          {errorKey ? (
            <p role="alert" className="text-xs font-medium text-destructive">
              {t(`dateRange.errors.${errorKey}`)}
            </p>
          ) : null}
        </div>

        <DialogFooter className="gap-2 sm:justify-between">
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={() => onOpenChange(false)}
          >
            {t("dateRange.cancel")}
          </Button>
          <Button type="button" className="flex-1" onClick={handleApply}>
            {t("dateRange.apply")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
