"use client";

import { useTranslations } from "next-intl";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatRupiah } from "@/lib/formatters";
import { useMockPortfolio } from "../../use-mock-portfolio";

export function LedgerBalance() {
  const t = useTranslations("portfolio");
  const locale = useActiveLocale();
  const { data } = useMockPortfolio();
  return data ? (
    <p className="font-mono text-xl">
      {formatRupiah(data.balanceIdr, locale, { maximumFractionDigits: 2 })}
    </p>
  ) : (
    <p>{t("balanceUnavailable")}</p>
  );
}
