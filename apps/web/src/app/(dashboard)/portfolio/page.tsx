import type { Metadata } from "next";
import { PortfolioPage } from "@/features/portfolio/portfolio-page";

export const metadata: Metadata = { title: "Portofolio | 1Stocks" };

export default function PortfolioRoute() {
  return <PortfolioPage />;
}
