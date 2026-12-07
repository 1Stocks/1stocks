"use client";

import { useState } from "react";
import { Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { validateCustomDateRange, type DateRangeValidationError } from "./validate-date-range";

export function DateRangePicker({
  open,
  onOpenChange,
  initialFrom,
  initialTo,
  onApply,
  title,
  fromLabel,
  toLabel,
  cancelLabel,
  applyLabel,
  errorText,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialFrom: string;
  initialTo: string;
  onApply: (from: string, to: string) => void;
  title: string;
  fromLabel: string;
  toLabel: string;
  cancelLabel: string;
  applyLabel: string;
  errorText: (error: DateRangeValidationError) => string;
}) {
  const [from, setFrom] = useState(initialFrom);
  const [to, setTo] = useState(initialTo);
  const [error, setError] = useState<DateRangeValidationError | null>(null);
  const ready = Boolean(from || to) && error === null;

  function handleApply() {
    const check = validateCustomDateRange(from, to);
    if (!check.valid) {
      setError(check.error);
      return;
    }
    setError(null);
    onApply(from, to);
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="w-[440px] max-w-[calc(100%-2rem)] gap-4 rounded-2xl border border-white/8 bg-card p-6 sm:max-w-[440px]"
      >
        <DialogTitle className="text-base font-semibold text-foreground">{title}</DialogTitle>
        <div className="grid gap-3 sm:grid-cols-2">
          <DateField
            id="range-from"
            label={fromLabel}
            value={from}
            invalid={fieldInvalid(error, from)}
            onChange={(value) => {
              setFrom(value);
              setError(null);
            }}
          />
          <DateField
            id="range-to"
            label={toLabel}
            value={to}
            invalid={fieldInvalid(error, to)}
            onChange={(value) => {
              setTo(value);
              setError(null);
            }}
          />
        </div>
        {error ? (
          <p role="alert" className="text-xs font-medium text-destructive">
            {errorText(error)}
          </p>
        ) : null}
        <div className="grid grid-cols-2 gap-3">
          <Button
            type="button"
            variant="secondary"
            className="h-11 rounded-[10px]"
            onClick={() => onOpenChange(false)}
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant={ready ? "default" : "secondary"}
            className={cn("h-11 rounded-[10px]", !ready && "text-muted-foreground")}
            onClick={handleApply}
          >
            {applyLabel}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function fieldInvalid(error: DateRangeValidationError | null, value: string) {
  if (error === "endBeforeStart" || error === "futureDate") return true;
  return error === "missingDates" && !value.trim();
}

function DateField({
  id,
  label,
  value,
  invalid,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  invalid: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-xs text-muted-foreground">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type="date"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={cn(
            "h-[42px] w-full rounded-[10px] border bg-background px-3 text-sm text-foreground scheme-dark focus:border-primary focus:outline-none",
            invalid ? "border-destructive" : "border-transparent",
          )}
        />
      </div>
    </div>
  );
}
