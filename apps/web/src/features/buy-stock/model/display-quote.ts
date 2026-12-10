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
) {
  switch (currency) {
    case "idr":
      if (idr !== null) return formatRupiah(idr, locale);
      if (usd !== null && rupiahPerUsd !== null)
        return formatRupiah(Math.round(usd * rupiahPerUsd), locale);
      return null;
    case "usd":
      if (usd !== null) return formatUsd(usd, locale);
      if (idr !== null && rupiahPerUsd !== null && rupiahPerUsd > 0) {
        return formatUsd(idr / rupiahPerUsd, locale);
      }
      return null;
    default: {
      const unreachable: never = currency;
      return unreachable;
    }
  }
}
