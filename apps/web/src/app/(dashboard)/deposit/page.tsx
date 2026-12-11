import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageContainer } from "@/components/layout/page-container";
import { DepositPage } from "@/features/deposit-withdraw";
import { DemoTradingPage } from "@/features/simulation";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("deposit") };
}

export default async function DepositRoute({
  searchParams,
}: {
  searchParams: Promise<{ amount?: string | string[]; demo?: string | string[] }>;
}) {
  const { amount, demo } = await searchParams;
  const requested = typeof amount === "string" && /^\d{1,8}$/.test(amount) ? Number(amount) : 0;
  return (
    <PageContainer>
      {demo === "1" ? (
        <DemoTradingPage screen="deposit" />
      ) : (
        <DepositPage initialAmount={requested} />
      )}
    </PageContainer>
  );
}
