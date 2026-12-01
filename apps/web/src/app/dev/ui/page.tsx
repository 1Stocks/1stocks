import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Toggle } from "@/components/ui/toggle";

const buttonVariants = ["default", "secondary", "outline", "ghost", "destructive", "link"] as const;
const buttonSizes = ["sm", "default", "lg", "xl"] as const;

export default async function DevUiPage() {
  if (process.env.NODE_ENV === "production") notFound();
  const t = await getTranslations("common");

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
    </main>
  );
}
