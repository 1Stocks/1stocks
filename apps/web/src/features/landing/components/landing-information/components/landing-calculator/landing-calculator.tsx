"use client";

import { type FormEvent } from "react";
import { ChevronDown } from "lucide-react";
import { Controller } from "react-hook-form";
import { useTranslations } from "next-intl";
import { CurrencyInput } from "@/components/common/currency-input";
import { DetailList, DetailRow } from "@/components/common/detail-list";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { formatRupiah } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import { useLandingCalculatorState } from "../../../../landing-calculator-context";
import { illustrativeSnapshot } from "../../../../landing.constants";

function EstimateIntro() {
  const t = useTranslations("landing");
  const { locale } = useLandingCalculatorState();
  return (
    <header className="grid gap-1">
      <h3 id="order-title" className="text-lg font-semibold text-foreground">
        {t("sample.title")}
      </h3>
      <p className="text-sm text-muted-foreground">
        {t("sample.price", {
          price: formatRupiah(illustrativeSnapshot.tokenPrice, locale),
        })}
      </p>
    </header>
  );
}

function EstimateForm() {
  const t = useTranslations("landing");
  const {
    form,
    estimate,
    invalid,
    locale,
    presets,
    selectedPreset,
    choosePreset,
    openReview,
    onAmountBlur,
    onAmountEdited,
    inputRef,
  } = useLandingCalculatorState();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    openReview();
  }

  return (
    <form className="grid gap-3" noValidate aria-labelledby="order-title" onSubmit={onSubmit}>
      <Field data-invalid={invalid || undefined}>
        <FieldLabel htmlFor="estimate-amount">{t("sample.amount")}</FieldLabel>
        <Controller
          control={form.control}
          name="amount"
          render={({ field }) => (
            <CurrencyInput
              id="estimate-amount"
              name={field.name}
              ref={(node) => {
                field.ref(node);
                inputRef.current = node;
              }}
              value={field.value}
              maxLength={15}
              aria-invalid={invalid || undefined}
              aria-describedby={invalid ? "amount-help" : undefined}
              onBlur={() => {
                field.onBlur();
                onAmountBlur();
              }}
              onValueChange={(digits) => {
                field.onChange(digits);
                onAmountEdited();
              }}
            />
          )}
        />
        {invalid ? <FieldError id="amount-help">{t("calculator.invalidAmount")}</FieldError> : null}
        <ToggleGroup
          variant="outline"
          multiple={false}
          value={selectedPreset ? [selectedPreset] : []}
          onValueChange={(groupValue) => {
            const next = groupValue.at(-1);
            if (next) choosePreset(next);
          }}
          aria-label={t("sample.amountChoices")}
          className="w-full flex-wrap"
        >
          {presets.map((preset) => (
            <ToggleGroupItem
              key={preset}
              value={preset}
              type="button"
              className="h-10 rounded-full px-3"
              onClick={() => choosePreset(preset)}
            >
              {formatRupiah(BigInt(preset), locale)}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <DetailList>
          <DetailRow
            label={t("sample.fee")}
            value={estimate ? formatRupiah(estimate.fee, locale) : t("calculator.emptyValue")}
            numeric
          />
          <DetailRow
            label={t("sample.tokens")}
            value={estimate?.tokens ?? t("calculator.emptyValue")}
            numeric
          />
        </DetailList>
        <Button type="submit" shape="pill" disabled={!estimate}>
          {t("sample.review")}
        </Button>
      </Field>
    </form>
  );
}

function EstimateReview() {
  const t = useTranslations("landing");
  const { estimate, locale, reviewHeadingRef, editAmount, finish } = useLandingCalculatorState();
  if (!estimate) return null;
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h3
            id="review-title"
            tabIndex={-1}
            ref={reviewHeadingRef}
            className="text-lg font-semibold"
          >
            {t("sample.reviewTitle")}
          </h3>
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-3">
        <DetailList>
          <DetailRow
            label={t("sample.amount")}
            value={formatRupiah(estimate.amount, locale)}
            numeric
          />
          <DetailRow label={t("sample.fee")} value={formatRupiah(estimate.fee, locale)} numeric />
          <DetailRow
            label={t("sample.total")}
            value={formatRupiah(estimate.amount, locale)}
            numeric
          />
          <DetailRow label={t("sample.tokens")} value={estimate.tokens} numeric />
        </DetailList>
        <p className="text-sm text-muted-foreground">{t("sample.feeNote")}</p>
        <div className="flex flex-wrap gap-2">
          <Button type="button" shape="pill" onClick={finish}>
            {t("sample.finish")}
          </Button>
          <Button type="button" variant="outline" shape="pill" onClick={editAmount}>
            {t("sample.editAmount")}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function EstimateResult() {
  const t = useTranslations("landing");
  const { finished, resultHeadingRef, resultRef } = useLandingCalculatorState();
  return (
    <section ref={resultRef} aria-labelledby="portfolio-title">
      <Card>
        <CardHeader>
          <CardTitle>
            <h3
              id="portfolio-title"
              tabIndex={-1}
              ref={resultHeadingRef}
              className="text-base font-semibold"
            >
              {t("sample.resultTitle")}
            </h3>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-muted-foreground" aria-live="polite">
            <p>{finished ? t("sample.doneTitle") : t("sample.emptyTitle")}</p>
            <p>{finished ? t("sample.doneDetail") : t("sample.emptyDetail")}</p>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}

function EstimateBody() {
  const { step } = useLandingCalculatorState();
  if (step === "review") return <EstimateReview />;
  return <EstimateForm />;
}

export function LandingCalculator() {
  const t = useTranslations("landing");
  const { open, onOpenChange, estimateRef, announcement } = useLandingCalculatorState();
  return (
    <Collapsible
      id="estimate"
      ref={estimateRef}
      open={open}
      onOpenChange={onOpenChange}
      className="mt-7 scroll-mt-6 rounded-xl bg-card text-card-foreground ring-1 ring-foreground/10"
    >
      <CollapsibleTrigger className="flex w-full cursor-pointer items-center justify-between gap-3 border-0 bg-transparent px-5 py-4 text-left text-base font-medium text-foreground">
        {t("sample.summary")}
        <span
          className={cn("inline-flex text-muted-foreground", open && "rotate-180")}
          aria-hidden="true"
        >
          <ChevronDown />
        </span>
      </CollapsibleTrigger>
      <CollapsibleContent className="grid max-w-xl gap-4 px-5 pb-5">
        <EstimateIntro />
        <EstimateBody />
        <EstimateResult />
        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {announcement}
        </p>
      </CollapsibleContent>
    </Collapsible>
  );
}
