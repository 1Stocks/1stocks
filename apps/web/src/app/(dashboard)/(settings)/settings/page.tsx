import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { parseComplianceStatus, ProfileSettingsPage } from "@/features/settings";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("settings") };
}

export default async function SettingsRoute({
  searchParams,
}: {
  searchParams: Promise<{ kyc?: string | string[] }>;
}) {
  const params = await searchParams;
  const kyc = Array.isArray(params.kyc) ? params.kyc[0] : params.kyc;
  return <ProfileSettingsPage compliance={kyc ? parseComplianceStatus(kyc) : undefined} />;
}
