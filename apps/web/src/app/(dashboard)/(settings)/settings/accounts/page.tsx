import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PayoutAccountsPage } from "@/features/settings";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("accounts") };
}

export default function AccountsRoute() {
  return <PayoutAccountsPage />;
}
