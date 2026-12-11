import { getTranslations } from "next-intl/server";
import { DocumentFrame } from "@/components/common/document-frame";
import { DisclaimerContent } from "./components/disclaimer-content";

export async function DisclaimerPage() {
  const t = await getTranslations("disclaimer");
  return (
    <DocumentFrame title={t("title")} back={t("back")}>
      <DisclaimerContent />
    </DocumentFrame>
  );
}
