import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageContainer } from "@/components/layout/page-container";
import { WithdrawPage } from "@/features/deposit-withdraw";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("withdraw") };
}

export default function WithdrawRoute() {
  return (
    <PageContainer>
      <WithdrawPage />
    </PageContainer>
  );
}
