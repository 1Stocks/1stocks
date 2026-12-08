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

export function ProfilePanel({ compliance }: { compliance: ComplianceStatus }) {
  const t = useTranslations("settings.profile");
  const account = useTranslations("account");
  const common = useTranslations("common");
  const locale = useActiveLocale();
  const session = useWalletSession();
  const view = complianceView(compliance);

  if (session.status !== "signed-in") return null;

  const name = session.google?.name || account("accountFallback");
  const email = session.google?.email;
  const initial = name.slice(0, 1).toLocaleUpperCase(intlTag(locale));
  const birthDate = formatDateTime(profileComplianceMock.birthDate, locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="grid gap-4 lg:gap-6">
      {view.blocked ? (
        <Alert variant="destructive">
          <AlertDescription>{t("blocked")}</AlertDescription>
        </Alert>
      ) : null}
      <Card>
        <CardContent className="grid gap-6">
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

          <dl className="grid gap-3">
            {(
              [
                ["citizenship", t("countryId")],
                ["residence", t("countryId")],
                ["birthDate", birthDate],
              ] as const
            ).map(([label, value]) => (
              <SettingsDefinitionRow key={label} label={t(label)} value={value} />
            ))}
          </dl>
        </CardContent>
      </Card>

      <UsPersonCard view={view} />
    </div>
  );
}
