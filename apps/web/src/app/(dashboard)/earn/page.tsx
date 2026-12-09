import Link from "next/link";
import { Sprout } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/common/page-header";
import { PageContainer } from "@/components/layout/page-container";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default async function EarnRoute() {
  const t = await getTranslations("navigation");
  return (
    <PageContainer className="grid gap-4.5">
      <PageHeader title={t("earn")} description={t("earnSubtitle")} />
      <Card className="border border-border">
        <CardHeader className="flex flex-row items-center gap-3">
          <div className="grid size-10 place-items-center rounded-lg bg-primary/15 text-primary">
            <Sprout className="size-5" />
          </div>
          <div>
            <CardTitle>{t("earnCardTitle")}</CardTitle>
            <CardDescription>{t("earnCardDescription")}</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <Button variant="secondary" nativeButton={false} render={<Link href="/portfolio" />}>
            {t("earnCta")}
          </Button>
        </CardContent>
      </Card>
    </PageContainer>
  );
}
