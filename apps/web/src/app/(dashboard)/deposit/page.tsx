import type { Metadata } from "next";
import { DepositPage } from "@/features/deposit-withdraw/deposit-page";

export const metadata: Metadata = { title: "Deposit Rupiah | 1Stocks" };

export default function DepositRoute() {
  return <DepositPage />;
}
