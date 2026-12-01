import type { StockQuoteResult } from "@1stocks/shared";
import type { Locale } from "@/i18n/config";
import { formatNumber } from "@/lib/formatters";

export type QuotedToken = Extract<StockQuoteResult, { status: "quoted" }>;

const grouped = {
  id: /^(?:\d+|\d{1,3}(?:\.\d{3})+)$/,
  en: /^(?:\d+|\d{1,3}(?:,\d{3})+)$/,
} as const;
const groupSeparator = { id: ".", en: "," } as const;
const decimalSeparator = { id: ",", en: "." } as const;

export function readRupiah(input: string, locale: Locale = "id"): string | null {
  const value = input.trim();
  if (!grouped[locale].test(value)) return null;
  const digits = value.replaceAll(groupSeparator[locale], "");
  if (digits.length > 12 || BigInt(digits) === 0n) return null;
  return BigInt(digits).toString();
}

export function formatAtomic(amount: string, decimals: number, locale: Locale = "id") {
  const digits = amount.padStart(decimals + 1, "0");
  if (decimals === 0) return formatNumber(BigInt(digits), locale, { maximumFractionDigits: 0 });
  const whole = formatNumber(BigInt(digits.slice(0, -decimals)), locale, {
    maximumFractionDigits: 0,
  });
  const fraction = digits.slice(-decimals).replace(/0+$/, "");
  return fraction ? `${whole}${decimalSeparator[locale]}${fraction}` : whole;
}

export function isCurrentQuote(quote: Pick<QuotedToken, "expiresAt">, now: number) {
  return Date.parse(quote.expiresAt) > now;
}
