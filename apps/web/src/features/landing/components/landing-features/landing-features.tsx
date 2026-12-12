import { getTranslations } from "next-intl/server";
import styles from "./landing-features.module.css";
import layout from "../../landing.module.css";
import Image from "next/image";
import { Check, X } from "lucide-react";
import { SampleChart } from "../sample-chart";
import { SectionHeading } from "../section-heading";

const features = ["dashboard", "control", "beforeAfter", "analytics"] as const;
const comparison = ["walletSetup", "networkFees", "googleLogin", "rupiahPreview"] as const;

export async function LandingFeatures() {
  const t = await getTranslations("landing.goldify.features");
  return (
    <section id="fitur" className={layout.band}>
      <SectionHeading section="features" />
      <div className={styles.bento}>
        {features.map((key) => (
          <article key={key} className={`${styles.bentoCard} ${styles[`feature_${key}`]}`}>
            <div className={styles.bentoCopy}>
              <h3>{t(`cards.${key}.title`)}</h3>
              <p>{t(`cards.${key}.body`)}</p>
            </div>
            {key === "dashboard" || key === "analytics" ? (
              <SampleChart
                initialMode={key === "dashboard" ? "candle" : "area"}
                variation={key === "analytics" ? 2 : 0}
                showMode={false}
              />
            ) : null}
            {key === "control" ? (
              <div className={styles.controlArt} aria-hidden="true">
                <Image
                  className={styles.controlGlow}
                  src="/landing/illustrations/feature-glow.svg"
                  alt=""
                  width={460}
                  height={320}
                />
                <Image
                  className={styles.controlBeam}
                  src="/landing/illustrations/feature-beam.svg"
                  alt=""
                  width={150}
                  height={220}
                />
                <Image
                  className={styles.controlPill}
                  src="/landing/illustrations/feature-pill.svg"
                  alt=""
                  width={220}
                  height={90}
                />
              </div>
            ) : null}
            {key === "beforeAfter" ? (
              <div className={styles.comparisonArt}>
                {comparison.map((item, index) => (
                  <div key={item} className={styles.comparisonRow}>
                    {index < 2 ? (
                      <X size={16} aria-hidden="true" />
                    ) : (
                      <Check size={16} aria-hidden="true" />
                    )}
                    <span>{t(`comparison.${item}`)}</span>
                  </div>
                ))}
                <div className={styles.comparisonLogo}>
                  <Image
                    src="/landing/illustrations/feature-banner.svg"
                    alt="1stocks"
                    width={420}
                    height={76}
                  />
                </div>
              </div>
            ) : null}
          </article>
        ))}
      </div>
    </section>
  );
}
