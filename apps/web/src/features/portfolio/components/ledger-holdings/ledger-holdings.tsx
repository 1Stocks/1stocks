"use client";

import { useTranslations } from "next-intl";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatDecimalPoint } from "@/lib/formatters";
import { useMockPortfolio } from "../../use-mock-portfolio";
import { PortfolioHoldings } from "../portfolio-holdings";

export function LedgerHoldings() {
  const t = useTranslations("portfolio");
  const locale = useActiveLocale();
  const { data, isPending, isError } = useMockPortfolio();
  if (isPending) return <p role="status">{t("loadingDemo")}</p>;
  if (isError) return <p role="alert">{t("loadDemoFailed")}</p>;
  if (!data.holdings.length) return <p>{t("emptyDemo")}</p>;

  return (
    <PortfolioHoldings
      idrx={false}
      holdings={data.holdings.map(({ token, shares, valueIdr }) => ({
        token,
        quantity: formatDecimalPoint(shares, locale),
        value: valueIdr,
      }))}
    />
  );
}
