import Link from "next/link";
import { CircleOff } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { BackLink } from "@/components/common/back-link";
import { DetailList, DetailRow } from "@/components/common/detail-list";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
} from "@/components/ui/empty";

export async function FundingPage({ withdrawal = false }: { withdrawal?: boolean }) {
  const t = await getTranslations("depositWithdraw");
  const title = withdrawal ? t("withdrawTitle") : t("depositTitle");
  const unavailable = withdrawal ? t("withdrawUnavailable") : t("depositUnavailable");
  const detail = withdrawal ? t("withdrawDetail") : t("depositDetail");
  const action = withdrawal ? t("withdrawAction") : t("depositAction");

  return (
    <div className="grid max-w-3xl gap-4.5">
      <BackLink href="/home">{t("backHome")}</BackLink>
      <PageHeader title={title} />
      <Card className="border border-border" aria-labelledby="status-dana">
        <CardHeader>
          <CardTitle>
            <h2 id="status-dana">{unavailable}</h2>
          </CardTitle>
          <CardDescription>{detail}</CardDescription>
        </CardHeader>
        <CardContent>
          <Empty className="border">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <CircleOff />
              </EmptyMedia>
              <EmptyDescription>{t("notAvailable")}</EmptyDescription>
            </EmptyHeader>
            <EmptyContent className="gap-4">
              <DetailList className="w-full text-left">
                <DetailRow label={t("amount")} value="—" />
                <DetailRow
                  label={withdrawal ? t("destination") : t("method")}
                  value={t("notAvailable")}
                />
              </DetailList>
              <Button type="button" disabled>
                {action}
              </Button>
            </EmptyContent>
          </Empty>
        </CardContent>
      </Card>
      <Button
        variant="link"
        className="w-fit"
        nativeButton={false}
        render={<Link href="/stocks/aapl" />}
      >
        {t("tryPreview")}
      </Button>
    </div>
  );
}
