import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { ComplianceView } from "@/features/settings/model/profile-compliance";
import { UsPersonCheck } from "./components/us-person-check";

const summaryBadge = {
  success: "brand",
  warning: "warning",
  destructive: "destructive",
} as const;

function Mono({ children }: { children: ReactNode }) {
  return <span className="font-mono tabular-nums">{children}</span>;
}

export function UsPersonCard({ view }: { view?: ComplianceView }) {
  const t = useTranslations("settings.profile");

  return (
    <Card>
      <CardHeader>
        <CardTitle id="us-person-heading">{t("usPerson")}</CardTitle>
        <CardDescription>{t(view ? "usPersonDemo" : "usPersonUnverified")}</CardDescription>
        <CardAction>
          <Badge variant={view ? summaryBadge[view.summaryTone] : "outline"}>
            {view
              ? t.rich(`summary.${view.summary}`, {
                  mono: (chunks) => <Mono>{chunks}</Mono>,
                })
              : t("unverified")}
          </Badge>
        </CardAction>
      </CardHeader>
      {view && (
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2" aria-labelledby="us-person-heading">
            {view.checks.map((check) => (
              <UsPersonCheck key={check.id} check={check} />
            ))}
          </div>
        </CardContent>
      )}
    </Card>
  );
}
