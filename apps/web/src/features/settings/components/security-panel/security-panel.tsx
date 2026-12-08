"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useWalletSession } from "@/features/account/model/use-wallet-session";
import { SettingsDefinitionRow } from "@/features/settings/components/settings-info-row";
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
    <div className="grid gap-4 lg:gap-6">
      <div className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold">{t("title")}</h2>
      </div>

      <Card className="py-6">
        <CardContent className="grid gap-5">
          <div className="grid gap-6">
            <SettingsDefinitionRow
              label={t("signInMethod")}
              value={email ? t("googleAccount", { email }) : common("notAvailable")}
            />
            <Separator />
            <SettingsDefinitionRow
              label={t("activeDevice")}
              value={t("deviceValue", {
                browser: t(`browsers.${browser}`),
                platform: t(`platforms.${platform}`),
              })}
            />
            <Separator />
            <SettingsDefinitionRow
              label={t("largeTrade")}
              value={t.rich("passkeyThreshold", {
                mono: (chunks) => <span className="font-mono tabular-nums">{chunks}</span>,
              })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <div className="grid gap-4">
            <p className="text-sm text-muted-foreground">{t("exportBody")}</p>
            <Button nativeButton={false} render={<Link href="/settings/export-key" />}>
              {t("exportAction")}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
