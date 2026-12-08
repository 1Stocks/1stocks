"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  isPayoutFieldError,
  payoutAccountSchema,
  type PayoutAccountForm,
  type PayoutAccountValues,
} from "@/features/settings/model/payout-account-schema";
import {
  payoutLegalName,
  providersForKind,
  type PayoutKind,
} from "@/features/settings/model/payout-accounts.mock";
import { cn } from "@/lib/utils";
import { PayoutProviderMark } from "../payout-provider-mark";

function fieldMessage(
  value: string | undefined,
  t: ReturnType<typeof useTranslations<"settings.accounts">>,
) {
  if (!value || !isPayoutFieldError(value)) return null;
  return t(`errors.${value}`);
}

export function AddAccountForm({
  onCancel,
  onSave,
}: {
  onCancel: () => void;
  onSave: (values: PayoutAccountValues) => void;
}) {
  const t = useTranslations("settings.accounts");
  const form = useForm<PayoutAccountForm, undefined, PayoutAccountValues>({
    resolver: zodResolver(payoutAccountSchema),
    defaultValues: { kind: "bank", providerId: "bca", accountNumber: "" },
  });
  const kind = useWatch({ control: form.control, name: "kind" });
  const providerId = useWatch({ control: form.control, name: "providerId" });
  const providers = providersForKind(kind);
  const numberError = fieldMessage(form.formState.errors.accountNumber?.message, t);

  function chooseKind(next: PayoutKind) {
    const first = providersForKind(next)[0];
    form.setValue("kind", next);
    if (first) form.setValue("providerId", first.id);
  }

  return (
    <form onSubmit={form.handleSubmit(onSave)} noValidate>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">{t("addTitle")}</CardTitle>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <Field>
              <FieldLabel>{t("kind")}</FieldLabel>
              <RadioGroup
                value={kind}
                onValueChange={(value) => {
                  if (value === "bank" || value === "ewallet") chooseKind(value);
                }}
                className="grid grid-cols-2 gap-2"
                aria-label={t("kind")}
              >
                {(["bank", "ewallet"] as const).map((option) => (
                  <FieldLabel
                    key={option}
                    className="h-11 w-auto cursor-pointer items-center justify-center rounded-lg border border-border has-data-checked:border-primary has-data-checked:text-primary"
                  >
                    <RadioGroupItem value={option} className="sr-only" />
                    {t(option)}
                  </FieldLabel>
                ))}
              </RadioGroup>
            </Field>
            <Field>
              <FieldLabel>{kind === "bank" ? t("chooseBank") : t("chooseWallet")}</FieldLabel>
              <RadioGroup
                value={providerId}
                onValueChange={(value) => {
                  const match = providers.find((provider) => provider.id === value);
                  if (match) form.setValue("providerId", match.id, { shouldValidate: true });
                }}
                className="grid grid-cols-2 gap-2 sm:grid-cols-4"
                aria-label={kind === "bank" ? t("chooseBank") : t("chooseWallet")}
              >
                {providers.map((provider) => (
                  <FieldLabel
                    key={provider.id}
                    className={cn(
                      "pt-4 pb-3 w-auto cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-border has-data-checked:border-primary",
                    )}
                  >
                    <RadioGroupItem value={provider.id} className="sr-only" />
                    <PayoutProviderMark provider={provider} />
                    <span className="text-sm font-medium">{provider.name}</span>
                  </FieldLabel>
                ))}
              </RadioGroup>
              <FieldError>{fieldMessage(form.formState.errors.providerId?.message, t)}</FieldError>
            </Field>
            <Field>
              <FieldLabel htmlFor="payout-number">
                {kind === "bank" ? t("accountNumber") : t("walletNumber")}
              </FieldLabel>
              <Input
                id="payout-number"
                inputMode="numeric"
                autoComplete="off"
                placeholder={t("numberPlaceholder")}
                aria-invalid={numberError ? true : undefined}
                className="font-mono tabular-nums"
                {...form.register("accountNumber")}
              />
              <FieldError>{numberError}</FieldError>
              <p className="text-sm text-muted-foreground">
                {t("ownerHint", { name: payoutLegalName })}
              </p>
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onCancel}>
            {t("cancel")}
          </Button>
          <Button type="submit">{t("save")}</Button>
        </CardFooter>
      </Card>
    </form>
  );
}
