"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CircleCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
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
      <Badge variant="warning">{t("onboardingDemo")}</Badge>
      <div role="status" className="grid min-h-28 content-center">
        {complete ? (
          <Alert variant="success" role="none" className={styles.enter}>
            <CircleCheck />
            <AlertTitle>{t("usDemoComplete")}</AlertTitle>
            <AlertDescription>{t("usDemoCompleteBody")}</AlertDescription>
          </Alert>
        ) : (
          <div className="grid gap-2">
            <OnboardingLoading active />
            <p className="font-medium">{t("usDemoChecking")}</p>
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
