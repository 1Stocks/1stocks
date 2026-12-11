import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Globe2 } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Panel, PreviewTitle } from "@/components/common/product-controls";
import { cn } from "@/lib/utils";
import { OnboardingAccount } from "./components/onboarding-account";
import { RiskAcknowledgment } from "./components/risk-acknowledgment";
import { RiskDisclaimer } from "./components/risk-disclaimer";
import { UsStatusCheck } from "./components/us-status-check";
import styles from "./onboarding.module.css";

export type OnboardingStep = "location" | "setup" | "identity" | "profile" | "us-status" | "risks";

export async function OnboardingPage({ step }: { step: OnboardingStep }) {
  const t = await getTranslations("product");
  const copy = await getTranslations("simulation");
  const data = {
    location: { title: t("locationTitle"), previous: "/onboarding/us-status" },
    setup: {
      title: copy("copy.setting_up_your_account"),
      body: t("setupBody"),
      phase: 1,
      previous: "/onboarding",
    },
    identity: {
      title: copy("copy.verify_identity"),
      body: t("identityBody"),
      phase: 2,
      previous: "/onboarding/setup",
    },
    profile: {
      title: copy("copy.review_your_details"),
      body: t("profileBody"),
      phase: 2,
      previous: "/onboarding/identity",
    },
    "us-status": {
      title: copy("copy.verify_us_status"),
      phase: 2,
      previous: "/onboarding/profile",
    },
    risks: {
      title: copy("copy.understand_the_risks"),
      body: t("risksBody"),
      phase: 3,
      previous: "/onboarding/us-status",
    },
  }[step];

  return (
    <main className={cn("grid min-h-svh bg-background px-4 py-8 sm:px-6", styles.screen)}>
      <div
        aria-hidden="true"
        className={cn(
          "fixed inset-x-0 top-0 z-10 h-0.5 origin-left bg-primary opacity-0",
          styles.navigationProgress,
        )}
      />
      <section
        className={cn("mx-auto grid w-full max-w-[29rem] content-center gap-4", styles.enter)}
      >
        <div className="flex items-center justify-between gap-3">
          <Image src="/brand/logo-dark.svg" alt="1stocks" width={106} height={28} priority />
          <Button nativeButton={false} variant="ghost" render={<Link href={data.previous} />}>
            <ArrowLeft data-icon="inline-start" />
            {t("onboardingBack")}
          </Button>
        </div>
        <Panel
          className="rounded-[18px]"
          title={
            <>
              {data.phase !== undefined && (
                <p className="mb-2 font-sans text-xs font-semibold text-primary">
                  {t("onboardingStep", { step: data.phase })}
                </p>
              )}
              <PreviewTitle title={data.title} />
            </>
          }
        >
          {data.body && <p className="text-sm text-muted-foreground">{data.body}</p>}
          {step === "setup" && <OnboardingAccount />}
          {step === "profile" && <OnboardingAccount profile />}
          {step === "identity" && (
            <>
              <ol className={cn("grid gap-2 text-sm", styles.stepList)}>
                {[t("identityIdStep"), t("identityProfileStep"), t("identityFaceStep")].map(
                  (label, index) => (
                    <li
                      key={label}
                      className="flex items-center gap-3 rounded-lg border border-border p-2.5"
                    >
                      <span
                        aria-hidden="true"
                        className="grid size-6 place-items-center rounded-full bg-muted font-semibold text-primary"
                      >
                        {index + 1}
                      </span>
                      {label}
                    </li>
                  ),
                )}
              </ol>
              <Alert variant="warning">
                <AlertDescription>{t("identityUnavailable")}</AlertDescription>
              </Alert>
              <Button nativeButton={false} render={<Link href="/onboarding/profile" />}>
                {t("reviewProfile")}
              </Button>
            </>
          )}
          {step === "location" && (
            <Alert variant="info">
              <Globe2 />
              <AlertDescription>{t("locationBody")}</AlertDescription>
            </Alert>
          )}
          {step === "us-status" && (
            <>
              <UsStatusCheck />
              <Button
                variant="link"
                nativeButton={false}
                render={<Link href="/onboarding/location" />}
              >
                {t("locationTitle")}
              </Button>
            </>
          )}
          {step === "risks" && (
            <>
              <RiskAcknowledgment />
              <RiskDisclaimer />
            </>
          )}
        </Panel>
      </section>
    </main>
  );
}
