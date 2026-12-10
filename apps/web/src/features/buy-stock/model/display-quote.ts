import type { DisplayCurrency } from "@/features/settings/model/appearance";
import type { Locale } from "@/i18n/config";
import { formatRupiah, formatUsd } from "@/lib/formatters";

/** Show one summary price in the selected display currency, using rupiah-per-dollar. */
export function displayQuote(
  currency: DisplayCurrency,
  locale: Locale,
  usd: number | null,
  idr: number | null,
  rupiahPerUsd: number | null,
  options?: Intl.NumberFormatOptions,
) {
  switch (currency) {
    case "idr":
      if (idr !== null) return formatRupiah(idr, locale, options);
      if (usd !== null && rupiahPerUsd !== null)
        return formatRupiah(Math.round(usd * rupiahPerUsd), locale, options);
      return null;
    case "usd":
      if (usd !== null) return formatUsd(usd, locale, options);
      if (idr !== null && rupiahPerUsd !== null && rupiahPerUsd > 0) {
        return formatUsd(idr / rupiahPerUsd, locale, options);
      }
      return null;
    default: {
      const unreachable: never = currency;
      return unreachable;
    }
  }
}
