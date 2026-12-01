import type { Metadata } from "next";
import { HistoryPage } from "@/features/history/history-page";

export const metadata: Metadata = { title: "Riwayat | 1Stocks" };

export default function HistoryRoute({
  searchParams,
}: {
  searchParams: Promise<{ jenis?: string | string[] }>;
}) {
  return <HistoryPage searchParams={searchParams} />;
}
