import { getTranslations } from "next-intl/server";
import layout from "../../landing.module.css";
import { SectionHeading } from "../section-heading";
import styles from "./landing-scenarios.module.css";

const useCases = [
  ["compare", "start", "control"],
  ["funding", "wallet", "learn"],
] as const;

export async function LandingScenarios() {
  const t = await getTranslations("landing.goldify.testimonials");
  return (
    <section className={styles.scenarios}>
      <SectionHeading section="testimonials" />
      <div className={styles.rows}>
        {useCases.map((row) => (
          <div key={row[0]} className={styles.track}>
            {[0, 1, 2].map((copy) => (
              <div key={copy} className={styles.lane} aria-hidden={copy > 0 || undefined}>
                {row.map((key) => (
                  <article key={key} className={layout.panel}>
                    <h3>{t(`cards.${key}.title`)}</h3>
                    <p>{t(`cards.${key}.body`)}</p>
                  </article>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
