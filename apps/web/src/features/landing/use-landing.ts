"use client";

import { useEffect, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { useTranslations } from "next-intl";
import type { Locale } from "@/i18n/config";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatNumber, formatRupiah } from "@/lib/formatters";
import { useDebouncedValue } from "@/lib/use-debounced-value";
import { estimatePresets } from "./landing.constants";
import { landingAmountSchema, type LandingAmountValues } from "./model/landing-schema";
import { estimateSample } from "./model/sample-estimate";

export type CalculatorStep = "input" | "review" | "done";

function otherLocale(locale: Locale): Locale {
  switch (locale) {
    case "id":
      return "en";
    case "en":
      return "id";
    default: {
      const unreachable: never = locale;
      return unreachable;
    }
  }
}

function readEstimate(value: string, locale: Locale) {
  const direct = estimateSample(value, locale);
  if (direct) return direct;
  const parsed = estimateSample(value, otherLocale(locale));
  if (!parsed) return null;
  return estimateSample(formatNumber(parsed.amount, locale), locale);
}

export function useLanding() {
  const locale = useActiveLocale();
  const t = useTranslations("landing");
  const form = useForm<LandingAmountValues>({
    // Indonesian renders as 250.000; English renders as 250,000.
    defaultValues: { amount: formatNumber(250_000, locale) },
    resolver: zodResolver(landingAmountSchema),
  });
  const watchedAmount = useWatch({ control: form.control, name: "amount" });
  const amount = watchedAmount ?? form.getValues("amount");
  const estimate = readEstimate(amount, locale);
  const [step, setStep] = useState<CalculatorStep>("input");
  const [open, setOpen] = useState(false);
  const [finished, setFinished] = useState(false);
  const [forceInvalid, setForceInvalid] = useState(false);
  const [interacted, setInteracted] = useState(false);
  const estimateRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const reviewHeadingRef = useRef<HTMLHeadingElement>(null);
  const resultHeadingRef = useRef<HTMLHeadingElement>(null);
  const resultRef = useRef<HTMLElement>(null);
  const focusInput = useRef(false);

  useEffect(() => {
    const current = form.getValues("amount");
    const quote = readEstimate(current, locale);
    if (!quote) return;
    const formatted = formatNumber(quote.amount, locale);
    if (formatted !== current) form.setValue("amount", formatted);
  }, [form, locale]);

  useEffect(() => {
    if (step === "review") reviewHeadingRef.current?.focus();
  }, [step]);

  useEffect(() => {
    if (step !== "done") return;
    resultHeadingRef.current?.focus({ preventScroll: true });
    resultRef.current?.scrollIntoView({ block: "start" });
  }, [step]);

  useEffect(() => {
    if (step !== "input" || !focusInput.current) return;
    focusInput.current = false;
    inputRef.current?.focus();
  }, [step]);

  const trimmed = amount.trim();
  const invalid = !estimate && (forceInvalid || trimmed !== "");
  const pendingAnnouncement = !interacted
    ? ""
    : estimate
      ? t("sample.announcement", {
          tokens: estimate.tokens,
          fee: formatRupiah(estimate.fee, locale),
        })
      : invalid
        ? t("calculator.invalidAmount")
        : "";
  const announcement = useDebouncedValue(pendingAnnouncement, 350);
  const selectedPreset = estimatePresets.find((preset) => estimate?.amount === BigInt(preset));

  function onAmountEdited() {
    setForceInvalid(false);
    setInteracted(true);
  }

  function onAmountBlur() {
    const current = form.getValues("amount");
    const quote = readEstimate(current, locale);
    if (quote) {
      form.setValue("amount", formatNumber(quote.amount, locale));
      return;
    }
    if (current.trim() === "") {
      setForceInvalid(true);
      setInteracted(true);
    }
  }

  function choosePreset(value: string) {
    if (!/^\d+$/.test(value)) return;
    form.setValue("amount", formatNumber(BigInt(value), locale), {
      shouldDirty: true,
      shouldValidate: true,
    });
    setForceInvalid(false);
    setInteracted(true);
  }

  function openReview() {
    const current = form.getValues("amount");
    const quote = readEstimate(current, locale);
    if (quote) {
      const formatted = formatNumber(quote.amount, locale);
      if (formatted !== current) form.setValue("amount", formatted);
    }
    void form.handleSubmit(
      () => setStep("review"),
      () => {
        setForceInvalid(true);
        setInteracted(true);
        inputRef.current?.focus();
      },
    )();
  }

  function editAmount() {
    focusInput.current = true;
    setStep("input");
  }

  function finish() {
    setFinished(true);
    setStep("done");
  }

  function openEstimate() {
    setOpen(true);
    requestAnimationFrame(() => {
      estimateRef.current?.scrollIntoView({ block: "start" });
    });
  }

  function onOpenChange(next: boolean) {
    setOpen(next);
  }

  return {
    form,
    estimate,
    step,
    presets: estimatePresets,
    selectedPreset,
    choosePreset,
    openReview,
    editAmount,
    finish,
    announcement,
    invalid,
    finished,
    open,
    onOpenChange,
    openEstimate,
    onAmountBlur,
    onAmountEdited,
    estimateRef,
    inputRef,
    reviewHeadingRef,
    resultHeadingRef,
    resultRef,
    locale,
  };
}
