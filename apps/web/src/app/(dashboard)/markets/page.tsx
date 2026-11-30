import type { Metadata } from "next";
import { MarketsPage } from "@/features/markets/markets-page";

export const metadata: Metadata = { title: "Pasar | 1Stocks" };

export default function MarketsRoute({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[]; halaman?: string }>;
}) {
  return <MarketsPage searchParams={searchParams} />;
}
