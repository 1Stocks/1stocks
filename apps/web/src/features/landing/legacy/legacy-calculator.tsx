"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { useActiveLocale } from "@/i18n/use-locale";
import { setupEstimator } from "./legacy-estimate";

export function LegacyCalculator() {
  const locale = useActiveLocale();
  const t = useTranslations("landing");
  useEffect(() => {
    const form = document.getElementById("estimate-form");
    if (form instanceof HTMLFormElement) {
      return setupEstimator(form, locale, {
        invalidAmount: t("sample.invalidAmount"),
        announce: (tokens, fee) => t("sample.announcement", { tokens, fee }),
        doneTitle: t("sample.doneTitle"),
        doneDetail: t("sample.doneDetail"),
      });
    }
  }, [locale, t]);
  return null;
}
