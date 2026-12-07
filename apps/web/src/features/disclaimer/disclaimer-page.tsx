import { getTranslations } from "next-intl/server";
import { DocumentFrame } from "@/components/common/document-frame";

const sections = ["notShares", "dividends", "eligibility", "risk"] as const;

export async function DisclaimerPage() {
  const t = await getTranslations("disclaimer");
  return (
    <DocumentFrame title={t("title")} back={t("back")}>
      <div className="grid gap-5 text-sm">
        <p className="text-muted-foreground">{t("effective")}</p>
        {sections.map((section) => (
          <section key={section} className="grid gap-1">
            <h2 className="text-base font-semibold">{t(`${section}.title`)}</h2>
            <p className="text-muted-foreground">{t(`${section}.body`)}</p>
          </section>
        ))}
      </div>
    </DocumentFrame>
  );
}
