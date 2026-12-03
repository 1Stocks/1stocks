import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { LandingCalculator } from "./components/landing-calculator";

export async function LandingInformation() {
  const t = await getTranslations("landing");
  const steps = [t("step1"), t("step2"), t("step3")] as const;
  return (
    <>
      <section
        id="cara-kerja"
        aria-labelledby="cara-kerja-judul"
        className="scroll-mt-6 border-t border-border py-10 sm:py-14"
      >
        <h2 id="cara-kerja-judul" className="text-2xl font-semibold text-foreground">
          {t("howItWorks")}
        </h2>
        <ol className="mt-5 grid list-none gap-3 p-0 sm:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step}>
              <Card className="h-full">
                <CardContent className="flex items-baseline gap-3 text-sm leading-6">
                  <span className="font-medium text-primary" aria-hidden="true">
                    {index + 1}.
                  </span>
                  {step}
                </CardContent>
              </Card>
            </li>
          ))}
        </ol>
        <LandingCalculator />
      </section>
      <section
        id="disclaimer"
        aria-labelledby="disclaimer-judul"
        className="scroll-mt-6 border-t border-border py-10 sm:py-14"
      >
        <Alert>
          <AlertTitle>
            <h2 id="disclaimer-judul" className="text-2xl font-semibold">
              {t("disclaimer")}
            </h2>
          </AlertTitle>
          <AlertDescription className="max-w-2xl">{t("disclaimerBody")}</AlertDescription>
        </Alert>
        <Button
          className="mt-4"
          variant="link"
          nativeButton={false}
          render={<Link href="/stocks/aapl" />}
        >
          {t("viewAppleEstimate")}
        </Button>
      </section>
    </>
  );
}
