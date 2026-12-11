"use client";

import { useTranslations } from "next-intl";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { useWalletSession } from "@/features/account/model/use-wallet-session";
import { SettingsDefinitionRow } from "@/features/settings/components/settings-info-row";
import {
  complianceView,
  profileComplianceMock,
  type ComplianceStatus,
} from "@/features/settings/model/profile-compliance";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatDateTime, intlTag } from "@/lib/formatters";
import { UsPersonCard } from "./components/us-person-card";
import { Separator } from "@/components/ui/separator";

export function ProfilePanel({ compliance }: { compliance?: ComplianceStatus }) {
  const t = useTranslations("settings.profile");
  const account = useTranslations("account");
  const common = useTranslations("common");
  const locale = useActiveLocale();
  const session = useWalletSession();
  const view = compliance ? complianceView(compliance) : undefined;

  if (session.status !== "signed-in") return null;

  const name = session.google?.name || account("accountFallback");
  const email = session.google?.email ?? session.email;
  const initial = name.slice(0, 1).toLocaleUpperCase(intlTag(locale));
  const birthDate = view
    ? formatDateTime(profileComplianceMock.birthDate, locale, {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : common("notAvailable");

  return (
    <div className="grid gap-4 lg:gap-6">
      {view?.blocked ? (
        <Alert variant="destructive">
          <AlertDescription>{t("blocked")}</AlertDescription>
        </Alert>
      ) : null}
      <Card>
        <CardContent className="grid gap-8">
          <div className="flex items-center gap-4">
            <Avatar className="size-12">
              <AvatarFallback className="bg-[linear-gradient(135deg,var(--avatar-from),var(--avatar-to))] text-base font-medium text-primary-foreground">
                {initial}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <h1 className="truncate text-lg font-semibold">{name}</h1>
              <p className="truncate text-sm text-muted-foreground">
                {email ? t("signedInWith", { email }) : common("notAvailable")}
              </p>
            </div>
          </div>

          <div className="grid gap-4">
            <SettingsDefinitionRow
              key={"citizenship"}
              label={t("citizenship")}
              value={view ? t("countryId") : common("notAvailable")}
            />
            <Separator />
            <SettingsDefinitionRow
              key={"residence"}
              label={t("residence")}
              value={view ? t("countryId") : common("notAvailable")}
            />
            <Separator />
            <SettingsDefinitionRow key={"birthDate"} label={t("birthDate")} value={birthDate} />
          </div>
        </CardContent>
      </Card>

      <UsPersonCard view={view} />
    </div>
  );
}
