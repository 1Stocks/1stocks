import type { Metadata } from "next";
import { HelpPage } from "@/features/help/help-page";

export const metadata: Metadata = { title: "Bantuan | 1Stocks" };

export default function HelpRoute() {
  return <HelpPage />;
}
