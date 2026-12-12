"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Info } from "lucide-react";
import { useTranslations } from "next-intl";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { OnboardingLoading } from "../onboarding-loading";
import styles from "../../onboarding.module.css";

export function UsStatusCheck() {
  const t = useTranslations("product");
  const [complete, setComplete] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setComplete(true), 1_200);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <>
      <div role="status" className="grid min-h-28 content-center">
        {complete ? (
          <Alert variant="info" role="none" className={styles.enter}>
            <Info />
            <AlertTitle>{t("usStatusPending")}</AlertTitle>
            <AlertDescription>{t("usStatusPendingBody")}</AlertDescription>
          </Alert>
        ) : (
          <div className="grid gap-2">
            <OnboardingLoading active />
            <p className="font-medium">{t("usStatusPreparing")}</p>
          </div>
        )}
      </div>
      {complete ? (
        <Button nativeButton={false} render={<Link href="/onboarding/risks" />}>
          {t("continueOnboarding")}
        </Button>
      ) : (
        <Button type="button" disabled>
          {t("continueOnboarding")}
        </Button>
      )}
    </>
  );
}
