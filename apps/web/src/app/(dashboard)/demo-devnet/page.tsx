import type { Metadata } from "next";
import { isAddress } from "@solana/kit";
import { getTranslations } from "next-intl/server";
import { readDemoRegistry } from "@1stocks/asset-catalog/demo";
import { DevnetDemoPage } from "@/features/devnet-demo/devnet-demo-page";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("devnetDemo") };
}
export const dynamic = "force-dynamic";

export default function DevnetRoute() {
  const mint = process.env.SOLANA_DEMO_TOKEN_MINT || "";
  const tokens = readDemoRegistry(process.env.SOLANA_DEMO_TOKEN_REGISTRY);
  return <DevnetDemoPage mint={isAddress(mint) ? mint : null} tokens={tokens} />;
}
