"use client";

import { type FormEvent, type RefObject } from "react";
import { Controller, type UseFormReturn } from "react-hook-form";
import { useTranslations } from "next-intl";
import { CurrencyInput } from "@/components/common/currency-input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useActiveLocale } from "@/i18n/use-locale";
import { parseAmount, type AmountForm } from "../../../../model/buy-schema";
import { formatIdr } from "../../../../model/quote-format";
import type { PresetLabel } from "../../../../model/offer-logic";
import type { QuoteProblem } from "../../../../model/buy-types";
import { BuyPanelHeading } from "../../../trading-header";
import { RequestError } from "../../../request-error";

function presetLabel(label: PresetLabel, t: ReturnType<typeof useTranslations<"buyStock">>) {
  switch (label) {
    case "hundredThousand":
      return t("presets.hundredThousand");
    case "fiveHundredThousand":
      return t("presets.fiveHundredThousand");
    case "oneMillion":
      return t("presets.oneMillion");
    case "fiveMillion":
      return t("presets.fiveMillion");
    default: {
      const unreachable: never = label;
      return unreachable;
    }
  }
}

export function AmountForm({
  form,
  presets,
  isRequesting,
  requestError,
  hasOffer,
  inputRef,
  onSubmit,
  onAmountChange,
  onPreset,
}: {
  form: UseFormReturn<AmountForm>;
  presets: readonly { value: string; label: PresetLabel }[];
  isRequesting: boolean;
  requestError: QuoteProblem | null;
  hasOffer: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
  onSubmit: (values: AmountForm) => void;
  onAmountChange: (digits: string) => void;
  onPreset: (value: string) => void;
}) {
  const t = useTranslations("buyStock");
  const locale = useActiveLocale();
  const amount = form.watch("amount");
  const parsed = parseAmount(amount);
  const invalid = (form.formState.isSubmitted || amount.length > 0) && parsed === null;
  const selected = presets.find((preset) => preset.value === parsed)?.value;

  function submit(event: FormEvent<HTMLFormElement>) {
    void form.handleSubmit(onSubmit, () => inputRef.current?.focus())(event);
  }

  return (
    <Card>
      <CardHeader>
        <BuyPanelHeading />
      </CardHeader>
      <CardContent>
        <form className="grid gap-3" noValidate onSubmit={submit}>
          <Field data-invalid={invalid || undefined}>
            <FieldLabel htmlFor="buy-amount">{t("amountLabel")}</FieldLabel>
            <Controller
              control={form.control}
              name="amount"
              render={({ field }) => (
                <CurrencyInput
                  id="buy-amount"
                  name={field.name}
                  ref={(node) => {
                    field.ref(node);
                    inputRef.current = node;
                  }}
                  value={field.value}
                  maxLength={15}
                  placeholder="0"
                  aria-invalid={invalid}
                  aria-describedby="amount-help"
                  onBlur={field.onBlur}
                  onValueChange={(digits) => {
                    field.onChange(digits);
                    if (digits !== field.value) onAmountChange(digits);
                  }}
                />
              )}
            />
            <ToggleGroup
              variant="outline"
              multiple={false}
              value={selected ? [selected] : []}
              onValueChange={(groupValue) => {
                const next = groupValue.at(-1);
                if (next) onPreset(next);
              }}
              aria-label={t("amountChoices")}
            >
              {presets.map((preset) => (
                <ToggleGroupItem
                  key={preset.value}
                  value={preset.value}
                  type="button"
                  aria-label={formatIdr(preset.value, locale)}
                  onClick={() => onPreset(preset.value)}
                >
                  {presetLabel(preset.label, t)}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            {invalid ? <FieldError>{t("invalidAmount")}</FieldError> : null}
            <FieldDescription id="amount-help">{t("amountHelp")}</FieldDescription>
            <RequestError problem={requestError} />
            <Button type="submit" className="w-full" disabled={isRequesting}>
              {isRequesting
                ? t("checkingOffers")
                : hasOffer
                  ? t("refreshEstimate")
                  : t("viewEstimate")}
            </Button>
            {isRequesting ? (
              <span className="sr-only" role="status">
                {t("requestingOffers")}
              </span>
            ) : null}
          </Field>
        </form>
      </CardContent>
    </Card>
  );
}
