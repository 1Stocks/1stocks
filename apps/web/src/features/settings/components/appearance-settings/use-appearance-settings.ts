"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { setLocale } from "@/i18n/set-locale";
import { useActiveLocale } from "@/i18n/use-locale";
import type { Locale } from "@/i18n/config";
import { defaultDisplayCurrency, type DisplayCurrency } from "@/features/settings/model/appearance";

export function useAppearanceSettings() {
  const locale = useActiveLocale();
  const router = useRouter();
  const [currency, setCurrency] = useState<DisplayCurrency>(defaultDisplayCurrency);

  async function chooseLocale(next: Locale) {
    if (next === locale) return;
    await setLocale(next);
    router.refresh();
  }

  return { locale, currency, setCurrency, chooseLocale };
}
