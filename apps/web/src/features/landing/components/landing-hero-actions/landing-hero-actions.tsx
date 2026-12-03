"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useLandingCalculatorState } from "../../landing-calculator-context";

export function LandingHeroActions() {
  const t = useTranslations("landing");
  const { openEstimate } = useLandingCalculatorState();
  return (
    <div className="flex w-full flex-col items-center gap-3.5 sm:w-auto sm:flex-row">
      <Button
        size="xl"
        shape="pill"
        className="w-full sm:w-auto"
        nativeButton={false}
        render={<Link href="/stocks/aapl" />}
      >
        {t("viewAppleEstimate")}
      </Button>
      <Button
        type="button"
        variant="outline"
        size="xl"
        shape="pill"
        className="w-full sm:w-auto"
        onClick={openEstimate}
      >
        {t("viewEstimate")}
      </Button>
    </div>
  );
}
