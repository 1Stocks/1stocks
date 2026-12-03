import type { DemoToken } from "@1stocks/asset-catalog/demo";
import type { Address } from "@solana/kit";
import { getTranslations } from "next-intl/server";
import { pageTitle } from "@/components/layout/surface-styles";
import { DevnetDemo } from "./devnet-demo";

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
      <h1 className={pageTitle}>{t("title")}</h1>
      <p>{t("intro")}</p>
      <p className="text-sm text-landing-muted">{t("requirements")}</p>
      <DevnetDemo mint={mint} tokens={tokens} />
    </div>
  );
}
