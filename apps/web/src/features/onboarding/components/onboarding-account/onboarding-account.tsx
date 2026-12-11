"use client";

import Link from "next/link";
import { CheckCircle2, Circle, LoaderCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { DetailList, DetailRow } from "@/components/common/detail-list";
import { Button } from "@/components/ui/button";
import { SignInButton } from "@/features/account/components/sign-in-button";
import { useWalletSession } from "@/features/account/model/use-wallet-session";
import { cn } from "@/lib/utils";
import { OnboardingLoading } from "../onboarding-loading";
import styles from "../../onboarding.module.css";

export function OnboardingAccount({ profile = false }: { profile?: boolean }) {
  const session = useWalletSession();
  const t = useTranslations("account");
  const p = useTranslations("product");
  const common = useTranslations("common");
  const ready = session.status === "signed-in";
  const wallet = ready ? session.wallet : undefined;
  const solanaReady = wallet?.status === "ready" && wallet.chain === "solana";

  if (profile && ready) {
    return (
      <>
        <DetailList>
          <DetailRow label={t("name")} value={session.google?.name ?? common("notAvailable")} />
          <DetailRow
            label={t("email")}
            value={session.email ?? session.google?.email ?? common("notAvailable")}
          />
        </DetailList>
        <Button nativeButton={false} render={<Link href="/onboarding/us-status" />}>
          {p("continueOnboarding")}
        </Button>
      </>
    );
  }

  if (!profile) {
    const steps = [
      { label: p("sessionStep"), complete: ready, pending: session.status === "loading" },
      { label: p("walletStep"), complete: solanaReady, pending: wallet?.status === "loading" },
    ];
    return (
      <>
        <OnboardingLoading active={steps.some(({ pending }) => pending)} />
        <ol className={cn("grid gap-2 text-sm", styles.stepList)}>
          {steps.map(({ label, complete, pending }) => {
            const Icon = complete ? CheckCircle2 : pending ? LoaderCircle : Circle;
            return (
              <li
                key={label}
                className="flex items-center gap-3 rounded-lg border border-border p-2.5"
              >
                <Icon
                  aria-hidden="true"
                  className={cn(
                    "size-5 text-muted-foreground",
                    complete && "text-success",
                    pending && "motion-safe:animate-spin",
                  )}
                />
                <span>{label}</span>
                <span className="sr-only">
                  {" "}
                  {complete ? p("stepDone") : pending ? p("stepWorking") : p("stepWaiting")}
                </span>
              </li>
            );
          })}
        </ol>
        {wallet?.status === "unavailable" && (
          <>
            <p role="alert">{t("walletUnavailable")}</p>
            <Button type="button" variant="outline" onClick={wallet.retry}>
              {common("tryAgain")}
            </Button>
          </>
        )}
        {ready && (
          <Button nativeButton={false} render={<Link href="/onboarding/identity" />}>
            {p("continueOnboarding")}
          </Button>
        )}
        {!ready && <SignInButton />}
      </>
    );
  }
  if (session.status === "loading") {
    return (
      <>
        <OnboardingLoading active />
        <SignInButton />
      </>
    );
  }
  return <SignInButton />;
}
