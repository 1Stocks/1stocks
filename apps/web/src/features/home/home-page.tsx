import Image from "next/image";
import Link from "next/link";
import { Compass, Inbox } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/common/page-header";
import { StatCard } from "@/components/common/stat-card";
import { StockLogo } from "@/components/common/stock-logo";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { AccountGreeting } from "@/features/account/components/account-details";

export async function HomePage() {
  const t = await getTranslations("home");
  const common = await getTranslations("common");
  return (
    <div className="grid gap-4.5">
      <PageHeader eyebrow={<AccountGreeting />} title={t("title")} />
      <Alert variant="highlight">
        <AlertDescription>{t("previewNote")}</AlertDescription>
      </Alert>

      <div className="grid items-start gap-4.5 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Card
          className="min-h-80 border border-border bg-linear-to-br from-brand-subtle via-card to-card"
          aria-labelledby="total-aset"
        >
          <CardHeader className="gap-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="grid gap-1">
                <CardDescription>
                  <h2 id="total-aset" className="text-xs font-medium tracking-wider uppercase">
                    {t("totalAssets")}
                  </h2>
                </CardDescription>
                <CardTitle className="text-2xl font-semibold">{t("noAssets")}</CardTitle>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" nativeButton={false} render={<Link href="/deposit" />}>
                  {t("deposit")}
                </Button>
                <Button
                  variant="secondary"
                  nativeButton={false}
                  render={<Link href="/stocks/aapl" />}
                >
                  {t("buyApple")}
                </Button>
                <Button variant="secondary" nativeButton={false} render={<Link href="/withdraw" />}>
                  {t("withdraw")}
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="grid gap-4">
            <Empty className="border">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Compass />
                </EmptyMedia>
                <EmptyTitle>{t("exploreTitle")}</EmptyTitle>
                <EmptyDescription>{t("exploreBody")}</EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button variant="link" nativeButton={false} render={<Link href="/markets" />}>
                  {t("openMarkets")}
                </Button>
              </EmptyContent>
            </Empty>
            <div className="grid gap-3 sm:grid-cols-3">
              <StatCard label={t("rupiahBalance")} value={common("notAvailable")} />
              <StatCard label={t("stockValue")} value="—" />
              <StatCard label={t("appleHeld")} value="—" />
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-3">
          <Item variant="outline" aria-labelledby="apple-beranda">
            <ItemMedia>
              <StockLogo symbol="AAPL" />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>
                <h2 id="apple-beranda">Apple</h2>
              </ItemTitle>
              <ItemDescription>{t("appleSubtitle")}</ItemDescription>
            </ItemContent>
            <ItemActions>
              <figure className="m-0 grid gap-1 text-right">
                <Image
                  src="/app-ui/home-apple-sparkline.svg"
                  alt=""
                  width={120}
                  height={36}
                  loading="eager"
                  unoptimized
                />
                <figcaption className="text-xs text-muted-foreground">
                  {t("chartCaption")}
                </figcaption>
              </figure>
            </ItemActions>
            <ItemFooter>
              <Button className="w-full" nativeButton={false} render={<Link href="/stocks/aapl" />}>
                {t("viewApple")}
              </Button>
            </ItemFooter>
          </Item>
          <Card className="border border-border" aria-labelledby="aktivitas-terbaru">
            <CardHeader>
              <CardTitle>
                <h2 id="aktivitas-terbaru">{t("recentActivity")}</h2>
              </CardTitle>
              <CardAction>
                <Button variant="link" nativeButton={false} render={<Link href="/history" />}>
                  {t("all")}
                </Button>
              </CardAction>
            </CardHeader>
            <CardContent>
              <Empty className="border">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <Inbox />
                  </EmptyMedia>
                  <EmptyDescription>{t("noTransactions")}</EmptyDescription>
                </EmptyHeader>
              </Empty>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
