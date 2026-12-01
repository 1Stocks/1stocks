import { getTranslations } from "next-intl/server";
import { panel } from "@/components/layout/legacy-styles";

export default async function DashboardLoading() {
  const t = await getTranslations("common");
  return (
    <p role="status" className={`${panel} text-sm text-landing-muted`}>
      {t("loadingPage")}
    </p>
  );
}
