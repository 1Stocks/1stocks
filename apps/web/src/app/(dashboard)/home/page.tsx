import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageContainer } from "@/components/layout/page-container";
import { HomePage } from "@/features/home";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("home") };
}

export default function HomeRoute() {
  return (
    <PageContainer>
      <HomePage />
    </PageContainer>
  );
}
