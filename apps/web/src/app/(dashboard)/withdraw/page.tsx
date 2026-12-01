import type { Metadata } from "next";
import { WithdrawPage } from "@/features/deposit-withdraw/withdraw-page";

export const metadata: Metadata = { title: "Withdraw | 1Stocks" };

export default function WithdrawRoute() {
  return <WithdrawPage />;
}
