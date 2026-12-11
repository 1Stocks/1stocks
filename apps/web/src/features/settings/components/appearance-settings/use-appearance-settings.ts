"use client";

import { useRouter } from "next/navigation";
import { setLocale } from "@/i18n/set-locale";
import { useActiveLocale } from "@/i18n/use-locale";
import type { Locale } from "@/i18n/config";
import { setDisplayCurrency, useDisplayCurrency } from "@/features/settings/model/display-currency";

export function useAppearanceSettings() {
  const locale = useActiveLocale();
  const router = useRouter();
  const currency = useDisplayCurrency();

  async function chooseLocale(next: Locale) {
    if (next === locale) return;
    await setLocale(next);
    router.refresh();
  }

  return { locale, currency, setCurrency: setDisplayCurrency, chooseLocale };
}
