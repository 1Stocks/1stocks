import { getTranslations } from "next-intl/server";
import { NavPills } from "@/components/common/nav-pills";
import { PageHeader } from "@/components/common/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { AccountProfile } from "@/features/account/components/account-details";

export async function SettingsPanel({ security = false }: { security?: boolean }) {
  const t = await getTranslations("settings");
  const title = security ? t("security") : t("profile");

  return (
    <div className="grid gap-4.5">
      <PageHeader title={t("title")} />
      <div className="grid items-start gap-4.5 md:grid-cols-[minmax(180px,228px)_minmax(0,1fr)]">
        <NavPills
          label={t("sections")}
          items={[
            { href: "/settings", label: t("profile"), active: !security },
            { href: "/settings/security", label: t("security"), active: security },
            { href: "/help", label: t("help") },
            { href: "/#disclaimer", label: t("disclaimer") },
          ]}
        />
        <Card className="border border-border" aria-label={title}>
          <CardHeader>
            <CardTitle>
              <h2>{title}</h2>
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <AccountProfile security={security} />
            <Separator />
            <p className="text-sm text-muted-foreground">
              {security ? t("passkeys") : t("verification")}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
