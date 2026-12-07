"use client";

import type { ReactNode } from "react";
import { CircleCheck, CircleX, TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { useWalletSession } from "@/features/account/model/use-wallet-session";
import {
  complianceView,
  profileComplianceMock,
  type ComplianceStatus,
} from "@/features/settings/model/profile-compliance";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatDateTime, intlTag } from "@/lib/formatters";
import { cn } from "@/lib/utils";

const toneClass = {
  success: "text-success",
  warning: "text-warning",
  destructive: "text-destructive",
} as const;

const checkIcon = {
  pass: CircleCheck,
  warn: TriangleAlert,
  fail: CircleX,
} as const;

const checkTone = {
  pass: "text-success",
  warn: "text-warning",
  fail: "text-destructive",
} as const;

function Mono({ children }: { children: ReactNode }) {
  return <span className="font-mono tabular-nums">{children}</span>;
}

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
    <div className="grid max-w-3xl gap-4">
      {view.blocked ? (
        <Alert variant="destructive">
          <AlertDescription>{t("blocked")}</AlertDescription>
        </Alert>
      ) : null}
      <Card>
        <CardContent className="grid gap-6">
          <div className="flex items-center gap-3">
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

          <dl className="grid gap-3 text-sm">
            {(
              [
                ["citizenship", t("countryId")],
                ["residence", t("countryId")],
                ["birthDate", birthDate],
              ] as const
            ).map(([label, value]) => (
              <div key={label} className="flex items-baseline justify-between gap-4">
                <dt className="text-muted-foreground">{t(label)}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>

          <section className="grid gap-3" aria-labelledby="us-person-heading">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="us-person-heading" className="text-base font-semibold">
                  {t("usPerson")}
                </h2>
                <p className="text-sm text-muted-foreground">{t("usPersonIntro")}</p>
              </div>
              <p className={cn("shrink-0 text-sm font-medium", toneClass[view.summaryTone])}>
                {t.rich(`summary.${view.summary}`, {
                  mono: (chunks) => <Mono>{chunks}</Mono>,
                })}
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {view.checks.map((check) => {
                const Icon = checkIcon[check.tone];
                return (
                  <div key={check.id} className="grid gap-2 rounded-lg bg-secondary p-3">
                    <div className="flex items-center gap-2">
                      <Icon className={cn("size-4", checkTone[check.tone])} aria-hidden />
                      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                        {t(`checks.${check.id}`)}
                      </p>
                    </div>
                    <p className="text-sm">{t(`details.${check.detail}`)}</p>
                  </div>
                );
              })}
            </div>
          </section>
        </CardContent>
      </Card>
    </div>
  );
}
