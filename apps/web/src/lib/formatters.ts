import type { Locale } from "@/i18n/config";

const intlLocale = { id: "id-ID", en: "en-US" } as const;

export function formatRupiah(
  value: number | bigint,
  locale: Locale,
  options?: Intl.NumberFormatOptions,
) {
  return `Rp${new Intl.NumberFormat(intlLocale[locale], { maximumFractionDigits: 0, ...options }).format(value)}`;
}

export function formatUsd(value: number, locale: Locale, options?: Intl.NumberFormatOptions) {
  return new Intl.NumberFormat(intlLocale[locale], {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    ...options,
  }).format(value);
}

export function formatNumber(
  value: number | bigint,
  locale: Locale,
  options?: Intl.NumberFormatOptions,
) {
  return new Intl.NumberFormat(intlLocale[locale], options).format(value);
}

export function formatDateTime(
  value: Date | string,
  locale: Locale,
  options?: Intl.DateTimeFormatOptions,
) {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat(intlLocale[locale], {
    timeZone: "Asia/Jakarta",
    ...options,
  }).format(date);
}

/** Display a dot-decimal string with the locale decimal separator. Grouping is unchanged. */
export function formatDecimalPoint(value: string, locale: Locale) {
  return locale === "id" ? value.replace(".", ",") : value;
}

export function intlTag(locale: Locale) {
  return intlLocale[locale];
}
