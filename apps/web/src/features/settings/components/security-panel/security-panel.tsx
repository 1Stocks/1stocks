"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useWalletSession } from "@/features/account/model/use-wallet-session";
import { deviceBrowser, devicePlatform } from "@/features/settings/model/device-label";

function useClientUserAgent() {
  return useSyncExternalStore(
    () => () => {},
    () => navigator.userAgent,
    () => "",
  );
}

export function SecurityPanel() {
  const t = useTranslations("settings.security");
  const common = useTranslations("common");
  const session = useWalletSession();
  const userAgent = useClientUserAgent();

  if (session.status !== "signed-in") return null;

  const email = session.google?.email;
  const browser = userAgent ? deviceBrowser(userAgent) : "browser";
  const platform = userAgent ? devicePlatform(userAgent) : "device";

  return (
    <Card className="max-w-3xl">
      <CardContent className="grid gap-5">
        <h1 className="text-lg font-semibold">{t("title")}</h1>
        <dl className="grid gap-4 text-sm">
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-muted-foreground">{t("signInMethod")}</dt>
            <dd className="text-end">
              {email ? t("googleAccount", { email }) : common("notAvailable")}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-muted-foreground">{t("activeDevice")}</dt>
            <dd className="text-end">
              {t("deviceValue", {
                browser: t(`browsers.${browser}`),
                platform: t(`platforms.${platform}`),
              })}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-muted-foreground">{t("largeTrade")}</dt>
            <dd className="text-end">
              {t.rich("passkeyThreshold", {
                mono: (chunks) => <span className="font-mono tabular-nums">{chunks}</span>,
              })}
            </dd>
          </div>
        </dl>
        <Separator />
        <div className="grid justify-items-center gap-4 text-center">
          <p className="max-w-xl text-sm text-muted-foreground">{t("exportBody")}</p>
          <Button nativeButton={false} render={<Link href="/settings/export-key" />}>
            {t("exportAction")}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
