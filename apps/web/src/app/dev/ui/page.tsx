import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { BackLink } from "@/components/common/back-link";
import { CountdownBadge } from "@/components/common/countdown-badge";
import { CurrencyInput } from "@/components/common/currency-input";
import { DetailList, DetailRow } from "@/components/common/detail-list";
import { ExternalLink } from "@/components/common/external-link";
import { NavPills } from "@/components/common/nav-pills";
import { PageHeader } from "@/components/common/page-header";
import { ResponsiveDialog } from "@/components/common/responsive-dialog";
import { StatCard } from "@/components/common/stat-card";
import { Stepper } from "@/components/common/stepper";
import { StockLogo } from "@/components/common/stock-logo";
import { WalletAddress } from "@/components/common/wallet-address";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Toggle } from "@/components/ui/toggle";

const buttonVariants = ["default", "secondary", "outline", "ghost", "destructive", "link"] as const;
const buttonSizes = ["sm", "default", "lg", "xl"] as const;

export default async function DevUiPage() {
  if (process.env.NODE_ENV === "production") notFound();
  const t = await getTranslations("common");
  const buy = await getTranslations("buyStock");
  const history = await getTranslations("history");
  const home = await getTranslations("home");
  const landing = await getTranslations("landing");

  return (
    <main className="grid gap-8 bg-background p-6 text-foreground">
      <h1 className="text-2xl font-semibold">{t("devUi.title")}</h1>
      <section className="grid gap-3">
        <h2 className="text-lg">{t("devUi.buttons")}</h2>
        {buttonVariants.map((variant) => (
          <div key={variant} className="flex flex-wrap items-center gap-2">
            {buttonSizes.map((size) => (
              <Button key={size} variant={variant} size={size}>
                {variant} {size}
              </Button>
            ))}
            <Button variant={variant} shape="pill">
              {variant} pill
            </Button>
            {variant === "secondary" ? (
              <Button variant="secondary" aria-expanded="true">
                secondary expanded
              </Button>
            ) : null}
          </div>
        ))}
      </section>
      <section className="flex flex-wrap gap-2">
        <Badge>default</Badge>
        <Badge variant="brand">brand</Badge>
        <Badge variant="issuer-ondo">Ondo</Badge>
        <Badge variant="positive">positive</Badge>
        <Badge variant="destructive">destructive</Badge>
      </section>
      <Alert>
        <AlertTitle>{t("devUi.defaultAlert")}</AlertTitle>
        <AlertDescription>{t("devUi.defaultAlertBody")}</AlertDescription>
      </Alert>
      <Alert variant="highlight">
        <AlertTitle>{t("devUi.highlight")}</AlertTitle>
        <AlertDescription>{t("devUi.highlightBody")}</AlertDescription>
      </Alert>
      <div className="flex gap-2">
        <Toggle variant="outline">{t("devUi.off")}</Toggle>
        <Toggle variant="outline" pressed>
          {t("devUi.on")}
        </Toggle>
      </div>
      <Tabs defaultValue="one">
        <TabsList>
          <TabsTrigger value="one">{t("devUi.one")}</TabsTrigger>
          <TabsTrigger value="two">{t("devUi.two")}</TabsTrigger>
        </TabsList>
        <TabsContent value="one">{t("devUi.defaultTabs")}</TabsContent>
        <TabsContent value="two">{t("devUi.secondTab")}</TabsContent>
      </Tabs>
      <PageHeader
        eyebrow={home("title")}
        title={t("devUi.title")}
        description={t("devUi.defaultAlertBody")}
        backHref="/home"
        actions={
          <Button nativeButton={false} render={<Link href="/deposit" />}>
            {home("deposit")}
          </Button>
        }
      />
      <BackLink href="/markets">{t("back")}</BackLink>
      <div className="flex flex-wrap items-center gap-3">
        <StockLogo symbol="AAPL" />
        <WalletAddress address="So11111111111111111111111111111111111111112" />
        <CountdownBadge expiresAt="2026-12-31T17:00:00.000Z" />
        <ExternalLink href="https://example.com">{buy("issuerDocument")}</ExternalLink>
      </div>
      <NavPills
        label={history("filter")}
        items={[
          { href: "/history", label: history("filters.all"), active: true },
          { href: "/history?jenis=beli", label: history("filters.buy") },
        ]}
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <StatCard label={home("totalAssets")} value={home("noAssets")} />
        <StatCard
          label={home("stockValue")}
          value="Rp0"
          change={landing("snapshotChange")}
          trend="positive"
        />
      </div>
      <DetailList>
        <DetailRow label={landing("sample.fee")} value="Rp500" numeric />
        <DetailRow label={buy("amount")} value="Rp100.000" hint={buy("amountHelp")} align="end" />
      </DetailList>
      <Field>
        <FieldLabel htmlFor="dev-rupiah">{buy("amountLabel")}</FieldLabel>
        <CurrencyInput id="dev-rupiah" name="amount" defaultValue="2500000" />
        <FieldDescription>{buy("amountHelp")}</FieldDescription>
      </Field>
      <Stepper current={2} steps={[landing("step1"), landing("step2"), landing("step3")]} />
      <ResponsiveDialog
        title={t("devUi.title")}
        description={t("devUi.highlightBody")}
        trigger={<Button variant="outline">{t("devUi.buttons")}</Button>}
      >
        <p>{t("devUi.defaultAlertBody")}</p>
      </ResponsiveDialog>
    </main>
  );
}
