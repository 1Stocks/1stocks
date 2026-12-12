import { getTranslations } from "next-intl/server";
import styles from "../../landing.module.css";

export async function SectionHeading({
  section,
}: {
  section: "about" | "features" | "values" | "integrations" | "testimonials";
}) {
  const t = await getTranslations(`landing.goldify.${section}`);
  return (
    <header className={styles.sectionHeading}>
      <span className={styles.kicker}>{t("badge")}</span>
      <h2>{t("title")}</h2>
      <p>{t("intro")}</p>
    </header>
  );
}
