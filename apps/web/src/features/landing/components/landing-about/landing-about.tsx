import { getTranslations } from "next-intl/server";
import styles from "./landing-about.module.css";
import layout from "../../landing.module.css";
import { SectionHeading } from "../section-heading";
import { LandingReveal } from "../landing-reveal";
import { MarketGauge } from "./components/market-gauge";

const whyCardColumns = [
  ["prices", "wallet"],
  ["funding", "fractional"],
] as const;
const whyIcons = {
  prices: "◷",
  wallet: "✦",
  funding: "⚡",
  fractional: "◎",
} as const;
const marketMetrics = [
  { key: "balance", value: "Rp12,4 jt" },
  { key: "price", value: "Rp5.857.470" },
  { key: "route", value: null },
] as const;

export async function LandingAbout() {
  const t = await getTranslations("landing.goldify.about");
  return (
    <section id="tentang" className={layout.band}>
      <LandingReveal>
        <SectionHeading section="about" />
      </LandingReveal>
      <LandingReveal className={styles.whyGrid}>
        {whyCardColumns.map((cards, index) => (
          <div
            key={cards[0]}
            className={`${styles.whyCards} ${index === 0 ? styles.whyLeft : styles.whyRight}`}
          >
            {cards.map((key) => {
              return (
                <article className={styles.whyCard} key={key}>
                  <h3>{t(`cards.${key}.title`)}</h3>
                  <span className={styles.whyIcon} aria-hidden="true">
                    {whyIcons[key]}
                  </span>
                  <p>{t(`cards.${key}.body`)}</p>
                </article>
              );
            })}
          </div>
        ))}
        <div className={styles.summary} id="harga">
          <div className={styles.marketSummary} data-goldify-market-summary>
            <h3>{t("market")}</h3>
            <MarketGauge
              labels={[
                t("gauge.strongSell"),
                t("gauge.sell"),
                t("gauge.neutral"),
                t("gauge.buy"),
                t("gauge.strongBuy"),
              ]}
              sample={t("gauge.sample")}
              signal={t("gauge.signal")}
            />
          </div>
          <dl className={styles.marketMetrics}>
            {marketMetrics.map((metric) => (
              <div key={metric.key}>
                <dt>{t(`metrics.${metric.key}.label`)}</dt>
                <dd>
                  <strong>{metric.value ?? t("metrics.route.value")}</strong>
                  <small>{t(`metrics.${metric.key}.caption`)}</small>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </LandingReveal>
    </section>
  );
}
