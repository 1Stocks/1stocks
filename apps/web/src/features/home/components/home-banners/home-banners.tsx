"use client";

import { useTranslations } from "next-intl";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { HomeDashboardData } from "@/types/home.types";

export function HomeBanners({
  accountStatus,
  marketStatus,
  stockName,
}: {
  accountStatus: HomeDashboardData["accountStatus"];
  marketStatus: HomeDashboardData["marketStatus"];
  stockName: string;
}) {
  const t = useTranslations("home");

  if (accountStatus === "restricted_us_person") {
    return (
      <Alert variant="warning">
        <AlertTitle>{t("restrictedTitle")}</AlertTitle>
        <AlertDescription>{t("restrictedBody", { name: stockName })}</AlertDescription>
      </Alert>
    );
  }

  if (marketStatus === "weekend" || marketStatus === "closed") {
    return (
      <Alert variant="highlight">
        <AlertDescription>
          {marketStatus === "weekend"
            ? t("weekendBanner", { name: stockName })
            : t("marketClosedBanner", { name: stockName })}
        </AlertDescription>
      </Alert>
    );
  }

  return null;
}
