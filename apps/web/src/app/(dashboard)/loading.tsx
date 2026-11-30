import { getTranslations } from "next-intl/server";
import { Skeleton } from "@/components/ui/skeleton";

export default async function DashboardLoading() {
  const t = await getTranslations("common");
  return (
    <div className="grid gap-4" aria-busy="true">
      <p role="status" className="sr-only">
        {t("loadingPage")}
      </p>
      <Skeleton className="h-10 w-full max-w-sm" />
      <Skeleton className="h-40 w-full rounded-xl" />
      <Skeleton className="h-40 w-full rounded-xl" />
    </div>
  );
}
