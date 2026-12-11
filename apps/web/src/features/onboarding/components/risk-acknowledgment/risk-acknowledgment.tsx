"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldLabel } from "@/components/ui/field";
import { completeOnboarding } from "@/features/account/model/onboarding-entry";
import { useWalletSession } from "@/features/account/model/use-wallet-session";

const risks = [
  "stock_tokens_provide_rights_from_the_issuer_without",
  "issuers_reinvest_dividends",
  "outside_us_market_hours_prices_may_differ_and",
  "investments_can_lose_value_1stocks_does_not_give",
] as const;

export function RiskAcknowledgment() {
  const t = useTranslations("simulation");
  const p = useTranslations("product");
  const session = useWalletSession();
  const router = useRouter();
  const [checked, setChecked] = useState<boolean[]>([]);
  const complete = risks.every((_, index) => checked[index]);
  return (
    <>
      {risks.map((risk, index) => (
        <FieldLabel
          key={risk}
          className="items-start rounded-lg border border-border bg-secondary p-3 font-normal"
        >
          <Checkbox
            checked={Boolean(checked[index])}
            onCheckedChange={(selected) =>
              setChecked((current) =>
                risks.map((_, position) =>
                  position === index ? selected : Boolean(current[position]),
                ),
              )
            }
          />
          {t(`copy.${risk}`)}
        </FieldLabel>
      ))}
      <Button
        type="button"
        disabled={!complete || session.status !== "signed-in"}
        onClick={() => {
          if (!complete || session.status !== "signed-in") return;
          completeOnboarding(session.userId);
          router.replace("/home");
        }}
      >
        {p("continueApp")}
      </Button>
    </>
  );
}
