import type { Metadata } from "next";
import { HomePage } from "@/features/home/home-page";

export const metadata: Metadata = { title: "Beranda | 1Stocks" };

export default function HomeRoute() {
  return <HomePage />;
}
