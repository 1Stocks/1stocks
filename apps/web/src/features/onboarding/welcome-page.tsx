"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { SkipLink } from "@/components/common/skip-link";
import { Button } from "@/components/ui/button";
import { SignInButton } from "@/features/account/components/sign-in-button";
import { useWalletSession } from "@/features/account/model/use-wallet-session";
import { useAppEntryPath } from "@/features/account/model/use-app-entry-path";
import { LandingLanguage } from "@/features/landing/components/landing-language";
import { WelcomeContent } from "./components/welcome-content";
import { cn } from "@/lib/utils";
import styles from "./onboarding.module.css";

export function WelcomePage() {
  const t = useTranslations("simulation");
  const product = useTranslations("product");
  const session = useWalletSession();
  const entry = useAppEntryPath(session.status === "signed-in" ? session.userId : undefined);

  return (
    <div className={cn("min-h-svh bg-background", styles.screen)}>
      <SkipLink />
      <main
        id="app-content"
        tabIndex={-1}
        className={cn("px-5 pt-5 outline-none sm:px-8", styles.enter)}
      >
        <WelcomeContent
          language={<LandingLanguage />}
          actions={
            <>
              <SignInButton label={t("copy.sign_in_with_google")} />
              {session.status === "signed-in" && (
                <Button nativeButton={false} render={<Link href={entry} />}>
                  {product(entry === "/onboarding/setup" ? "resumeOnboarding" : "continueApp")}
                </Button>
              )}
              <Button nativeButton={false} variant="outline" render={<Link href="/markets" />}>
                {product("browseMarkets")}
              </Button>
              <Button nativeButton={false} variant="ghost" render={<Link href="/help" />}>
                {t("copy.how_it_works")}
              </Button>
            </>
          }
          disclosure={
            <Link className="w-fit text-sm text-muted-foreground hover:underline" href="/tentang">
              {product("about")}
            </Link>
          }
        />
      </main>
    </div>
  );
}
