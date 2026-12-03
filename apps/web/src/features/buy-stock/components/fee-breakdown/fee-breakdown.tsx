"use client";

import type { QuoteFee } from "@1stocks/shared";
import { useTranslations } from "next-intl";
import { DetailList, DetailRow } from "@/components/common/detail-list";
import { useActiveLocale } from "@/i18n/use-locale";
import { feeName } from "../../model/offer-logic";
import { offerText } from "../../model/offer-text";
import { formatQuantity } from "../../model/quote-format";

function feeStatus(
  included: boolean | undefined,
  t: ReturnType<typeof useTranslations<"buyStock">>,
) {
  switch (included) {
    case undefined:
      return t("feeStatusUnknown");
    case true:
      return t("feeIncluded");
    case false:
      return t("feeExcluded");
    default: {
      const unreachable: never = included;
      return unreachable;
    }
  }
}

function feeLabel(
  name: string,
  buy: ReturnType<typeof useTranslations<"buyStock">>,
  errors: ReturnType<typeof useTranslations<"errors">>,
) {
  const label = feeName(name);
  if ("literal" in label) return label.literal;
  return offerText(label, buy, errors);
}

export function FeeBreakdown({ title, costs }: { title: string; costs: QuoteFee[] }) {
  const t = useTranslations("buyStock");
  const errors = useTranslations("errors");
  const locale = useActiveLocale();
  return (
    <div className="grid gap-2 border-t pt-3">
      <h3 className="text-sm font-medium">{title}</h3>
      {costs.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("feesNotItemized")}</p>
      ) : (
        <DetailList>
          {costs.map((fee, index) => (
            <DetailRow
              key={`${fee.name}-${index}`}
              label={
                <>
                  {feeLabel(fee.name, t, errors)}
                  <span className="mt-1 block text-xs font-normal text-muted-foreground">
                    {feeStatus(fee.included, t)}
                  </span>
                </>
              }
              value={formatQuantity(fee.amount, locale)}
              numeric
            />
          ))}
        </DetailList>
      )}
    </div>
  );
}
