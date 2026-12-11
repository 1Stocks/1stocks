import { useTranslations } from "next-intl";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatNumber, formatRupiah, formatUsd } from "@/lib/formatters";

export function useSimulationCopy() {
  const locale = useActiveLocale();
  const t = useTranslations("simulation");
  return {
    localized: (id: string, en: string) => (locale === "en" ? en : id),
    t,
    locale,
    rp: (value: number) => formatRupiah(value, locale),
    usd: (value: number) => formatUsd(value, locale),
    number: (value: number, digits = 4) =>
      formatNumber(value, locale, { maximumFractionDigits: digits }),
  };
}
