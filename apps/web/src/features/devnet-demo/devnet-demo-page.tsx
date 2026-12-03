import type { DemoToken } from "@1stocks/asset-catalog/demo";
import type { Address } from "@solana/kit";
import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/common/page-header";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { DevnetDemo } from "./components/devnet-demo";

export async function DevnetDemoPage({
  mint,
  tokens,
}: {
  mint: Address | null;
  tokens: DemoToken[];
}) {
  const t = await getTranslations("devnetDemo");
  return (
    <div className="grid max-w-2xl gap-4">
      <PageHeader title={t("title")} description={t("intro")} />
      <Card>
        <CardHeader>
          <CardDescription>{t("requirements")}</CardDescription>
        </CardHeader>
        <CardContent>
          <DevnetDemo mint={mint} tokens={tokens} />
        </CardContent>
      </Card>
    </div>
  );
}
