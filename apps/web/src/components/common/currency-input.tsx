"use client";

import { useState, type ComponentProps } from "react";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatNumber } from "@/lib/formatters";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";

type CurrencyInputProps = Omit<
  ComponentProps<typeof InputGroupInput>,
  "value" | "defaultValue" | "onChange" | "inputMode" | "name"
> & {
  value?: string;
  defaultValue?: string;
  name?: string;
  onValueChange?: (digits: string) => void;
};

function digitsOnly(value: string) {
  return value.replace(/\D/g, "").replace(/^0+(?=\d)/, "");
}

function formatDigits(digits: string, locale: Locale) {
  if (!digits) return "";
  return formatNumber(BigInt(digits), locale, { maximumFractionDigits: 0 });
}

export function CurrencyInput({
  value,
  defaultValue = "",
  onValueChange,
  name,
  className,
  ...props
}: CurrencyInputProps) {
  const locale = useActiveLocale();
  const [uncontrolled, setUncontrolled] = useState(() => digitsOnly(defaultValue));
  const digits = digitsOnly(value ?? uncontrolled);

  return (
    <InputGroup>
      <InputGroupAddon>
        <InputGroupText>Rp</InputGroupText>
      </InputGroupAddon>
      {name ? <input type="hidden" name={name} value={digits} readOnly /> : null}
      <InputGroupInput
        inputMode="numeric"
        autoComplete="off"
        className={cn("font-mono tabular-nums", className)}
        value={formatDigits(digits, locale)}
        onChange={(event) => {
          const next = digitsOnly(event.target.value);
          if (value === undefined) setUncontrolled(next);
          onValueChange?.(next);
        }}
        {...props}
      />
    </InputGroup>
  );
}
