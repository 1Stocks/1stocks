import type { QuoteAmount } from "@1stocks/shared";
import type { Locale } from "@/i18n/config";
import { formatDateTime, formatRupiah } from "@/lib/formatters";
import { formatAtomic, type QuotedToken } from "./quote-display";

const clock = { hour: "2-digit", minute: "2-digit", second: "2-digit" } as const;

export function formatQuoteTime(iso: string, locale: Locale) {
  return formatDateTime(iso, locale, clock);
}

export function formatIdr(amount: string, locale: Locale) {
  return formatRupiah(BigInt(amount), locale);
}

export function formatQuantity(amount: QuoteAmount<string>, locale: Locale) {
  return `${formatAtomic(amount.amountAtomic, amount.decimals, locale)} ${amount.symbol}`;
}

export function formatMinimum(quote: QuotedToken, locale: Locale) {
  return formatQuantity({ ...quote.output, amountAtomic: quote.minimumOutputAtomic }, locale);
}

export function formatCostPerShare(value: string, locale: Locale) {
  return formatAtomic(value.replace(".", ""), 2, locale);
}
