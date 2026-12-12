import { getTranslations } from "next-intl/server";
import styles from "../../landing.module.css";
import { SectionHeading } from "../section-heading";

const values = [
  ["accuracy", "◎"],
  ["simplicity", "✦"],
  ["transparency", "◇"],
  ["access", "⚡"],
  ["investors", "↗"],
  ["iteration", "∞"],
] as const;

export async function LandingValues() {
  const t = await getTranslations("landing.goldify.values");
  return (
    <section className={styles.band}>
      <SectionHeading section="values" />
      <div className={styles.valuesGrid}>
        {values.map(([key, icon]) => (
          <article key={key} className={styles.panel}>
            <span className={styles.panelIcon} aria-hidden="true">
              {icon}
            </span>
            <h3>{t(`cards.${key}.title`)}</h3>
            <p>{t(`cards.${key}.body`)}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
