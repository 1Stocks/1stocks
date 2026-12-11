import { useTranslations } from "next-intl";

const sections = ["notShares", "dividends", "eligibility", "risk"] as const;

export function DisclaimerContent() {
  const t = useTranslations("disclaimer");
  return (
    <div className="grid gap-5 text-sm">
      <p className="text-muted-foreground">{t("effective")}</p>
      {sections.map((section) => (
        <section key={section} className="grid gap-1">
          <h2 className="text-base font-semibold">{t(`${section}.title`)}</h2>
          <p className="text-muted-foreground">{t(`${section}.body`)}</p>
        </section>
      ))}
    </div>
  );
}
