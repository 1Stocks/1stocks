import { notFound } from "next/navigation";
import { isProduction } from "@/config/env";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Toggle } from "@/components/ui/toggle";

const buttonVariants = ["default", "secondary", "outline", "ghost", "destructive", "link"] as const;
const buttonSizes = ["sm", "default", "lg", "xl"] as const;

export default function DevUiPage() {
  if (isProduction) notFound();

  return (
    <main className="grid gap-8 bg-background p-6 text-foreground">
      <h1 className="text-2xl font-semibold">UI variants</h1>
      <section className="grid gap-3">
        <h2 className="text-lg">Buttons</h2>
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
        <AlertTitle>Default</AlertTitle>
        <AlertDescription>Default alert.</AlertDescription>
      </Alert>
      <Alert variant="highlight">
        <AlertTitle>Highlight</AlertTitle>
        <AlertDescription>Highlight alert.</AlertDescription>
      </Alert>
      <div className="flex gap-2">
        <Toggle variant="outline">Off</Toggle>
        <Toggle variant="outline" pressed>
          On
        </Toggle>
      </div>
      <Tabs defaultValue="one">
        <TabsList>
          <TabsTrigger value="one">One</TabsTrigger>
          <TabsTrigger value="two">Two</TabsTrigger>
        </TabsList>
        <TabsContent value="one">Default tabs</TabsContent>
        <TabsContent value="two">Second tab</TabsContent>
      </Tabs>
    </main>
  );
}
