import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { DepositPage } from "@/features/deposit-withdraw/deposit-page";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("deposit") };
}

export default function DepositRoute() {
  return <DepositPage />;
}
