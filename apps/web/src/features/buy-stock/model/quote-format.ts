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

export function quoteRate(
  quote: QuotedToken,
  amount: string,
  side: "buy" | "sell",
  locale: Locale,
) {
  const direct = Number(quote.idrxPerToken);
  if (Number.isFinite(direct) && direct > 0) return formatRupiah(direct, locale);
  const received = Number(quote.output.amountAtomic) / 10 ** quote.output.decimals;
  const spent = quote.spent ? Number(quote.spent.amountAtomic) / 10 ** quote.spent.decimals : 0;
  const rate = side === "buy" ? Number(amount) / received : received / spent;
  return Number.isFinite(rate) && rate > 0 ? formatRupiah(Math.round(rate), locale) : null;
}

export function quoteReceiveGap(quote: QuotedToken) {
  const expected = BigInt(quote.output.amountAtomic);
  const minimum = BigInt(quote.minimumOutputAtomic);
  if (expected <= 0n || minimum > expected) return null;
  return Number(((expected - minimum) * 1_000_000n) / expected) / 1_000_000;
}
