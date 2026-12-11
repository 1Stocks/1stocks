import { PageContainer } from "@/components/layout/page-container";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { dashboardDataSource } from "@/server/dashboard-data-source";
import { HomePage } from "@/features/home";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("home") };
}

export default function HomeRoute() {
  return (
    <PageContainer>
      <HomePage mockDevnet={dashboardDataSource() === "mock-devnet"} />
    </PageContainer>
  );
}
