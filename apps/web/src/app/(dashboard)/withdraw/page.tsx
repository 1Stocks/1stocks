import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { WithdrawPage } from "@/features/deposit-withdraw/withdraw-page";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("withdraw") };
}

export default function WithdrawRoute() {
  return <WithdrawPage />;
}
