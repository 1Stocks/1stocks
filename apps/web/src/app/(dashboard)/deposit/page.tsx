import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageContainer } from "@/components/layout/page-container";
import { DepositPage } from "@/features/deposit-withdraw";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("deposit") };
}

export default function DepositRoute() {
  return (
    <PageContainer>
      <DepositPage />
    </PageContainer>
  );
}
