import type { Metadata } from "next";
import { isAddress } from "@solana/kit";
import { readDemoRegistry } from "@1stocks/asset-catalog/demo";
import { DevnetDemoPage } from "@/features/devnet-demo/devnet-demo-page";

export const metadata: Metadata = { title: "Demo Solana Devnet | 1Stocks" };
export const dynamic = "force-dynamic";

export default function DevnetRoute() {
  const mint = process.env.SOLANA_DEMO_TOKEN_MINT?.trim() ?? "";
  const tokens = readDemoRegistry(process.env.SOLANA_DEMO_TOKEN_REGISTRY);
  return <DevnetDemoPage mint={isAddress(mint) ? mint : null} tokens={tokens} />;
}
