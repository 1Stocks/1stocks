import { formatAtomic } from "@/features/buy-stock/model/quote-display";
import type { Locale } from "@/i18n/config";

const grouped = {
  id: /^(?:\d+|\d{1,3}(?:\.\d{3})+)$/,
  en: /^(?:\d+|\d{1,3}(?:,\d{3})+)$/,
} as const;
const groupSeparator = { id: ".", en: "," } as const;

export function estimateSample(input: string, locale: Locale = "id") {
  const raw = input.trim();
  if (!grouped[locale].test(raw)) return null;

  const amount = BigInt(raw.replaceAll(groupSeparator[locale], ""));
  if (amount < 10000n || amount > 100000000n) return null;

  const fee = (amount + 100n) / 200n;
  const microTokens = (amount - fee) / 4n;
  return { amount, fee, tokens: formatAtomic(microTokens.toString(), 6, locale) };
}
