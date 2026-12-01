"use client";

import { useLocale } from "next-intl";
import { defaultLocale, isLocale, type Locale } from "./config";

export function useActiveLocale(): Locale {
  const locale = useLocale();
  return isLocale(locale) ? locale : defaultLocale;
}
