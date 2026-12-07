"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useForm, useWatch } from "react-hook-form";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  isPayoutFieldError,
  payoutAccountSchema,
  type PayoutAccountForm,
  type PayoutAccountValues,
} from "@/features/settings/model/payout-account-schema";
import {
  maskAccountNumber,
  payoutLegalName,
  payoutProvider,
  providersForKind,
  type PayoutKind,
} from "@/features/settings/model/payout-accounts.mock";
import { cn } from "@/lib/utils";
import { usePayoutAccounts } from "./use-payout-accounts";

function fieldMessage(
  value: string | undefined,
  t: ReturnType<typeof useTranslations<"settings.accounts">>,
) {
  if (!value || !isPayoutFieldError(value)) return null;
  return t(`errors.${value}`);
}

function AddAccountForm({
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
    <form className="grid gap-5" onSubmit={form.handleSubmit(onSave)} noValidate>
      <h2 className="text-base font-semibold">{t("addTitle")}</h2>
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
                  "h-16 w-auto cursor-pointer flex-col items-center justify-center rounded-lg border border-border has-data-checked:border-primary",
                )}
              >
                <RadioGroupItem value={provider.id} className="sr-only" />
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
      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          {t("cancel")}
        </Button>
        <Button type="submit">{t("save")}</Button>
      </div>
    </form>
  );
}

export function PayoutAccounts() {
  const t = useTranslations("settings.accounts");
  const book = usePayoutAccounts();
  const pending = book.pendingDelete;
  const pendingProvider = pending ? payoutProvider(pending.providerId) : undefined;

  return (
    <Card className="max-w-3xl">
      <CardContent className="grid gap-4">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-lg font-semibold">{t("title")}</h1>
          {book.adding ? null : (
            <Button type="button" size="sm" onClick={book.startAdd}>
              <Plus aria-hidden />
              {t("add")}
            </Button>
          )}
        </div>
        {book.adding ? (
          <AddAccountForm onCancel={book.cancelAdd} onSave={book.saveAccount} />
        ) : book.accounts.length === 0 ? (
          <Empty className="border-0">
            <EmptyHeader>
              <EmptyMedia>
                <Image src="/app-ui/mascot-empty.png" alt="" width={72} height={72} />
              </EmptyMedia>
              <EmptyTitle>{t("emptyTitle")}</EmptyTitle>
              <EmptyDescription>{t("emptyBody")}</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button type="button" onClick={book.startAdd}>
                {t("addAccount")}
              </Button>
            </EmptyContent>
          </Empty>
        ) : (
          <ItemGroup className="gap-0">
            {book.accounts.map((account) => {
              const provider = payoutProvider(account.providerId);
              if (!provider) return null;
              const mask = maskAccountNumber(account.accountNumber);
              return (
                <Item key={account.id} role="listitem" className="px-0">
                  <ItemMedia className="grid size-10 place-items-center rounded-lg bg-secondary text-xs font-semibold">
                    {provider.name.slice(0, 3)}
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle className="font-mono tabular-nums">
                      {provider.name} {mask}
                    </ItemTitle>
                    <ItemDescription>
                      {payoutLegalName} · {t(provider.kind)}
                    </ItemDescription>
                  </ItemContent>
                  <ItemActions>
                    {account.primary ? (
                      <Badge variant="positive">{t("primary")}</Badge>
                    ) : (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => book.makePrimary(account.id)}
                      >
                        {t("makePrimary")}
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={t("delete")}
                      onClick={() => book.askDelete(account.id)}
                    >
                      <Trash2 aria-hidden />
                    </Button>
                  </ItemActions>
                </Item>
              );
            })}
          </ItemGroup>
        )}
        <p className="text-sm text-muted-foreground">{t("withdrawNote")}</p>
      </CardContent>
      <AlertDialog
        open={pending !== null}
        onOpenChange={(open) => {
          if (!open) book.cancelDelete();
        }}
      >
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogTitle>
              {pendingProvider
                ? t("deleteTitle", {
                    provider: pendingProvider.name,
                    mask: pending ? maskAccountNumber(pending.accountNumber) : "",
                  })
                : t("delete")}
            </AlertDialogTitle>
            <AlertDialogDescription>{t("deleteBody")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={book.confirmDelete}>
              {t("deleteAction")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
