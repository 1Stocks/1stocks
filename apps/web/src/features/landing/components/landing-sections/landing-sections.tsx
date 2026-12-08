import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Check, X } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { LandingEcosystem } from "../landing-ecosystem";
import { LandingReveal } from "../landing-reveal";
import { LandingStickySequence } from "../landing-sticky-sequence";
import styles from "../../landing.module.css";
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
const features = ["dashboard", "control", "beforeAfter", "analytics"] as const;
const values = [
  ["accuracy", "◎"],
  ["simplicity", "✦"],
  ["transparency", "◇"],
  ["access", "⚡"],
  ["investors", "↗"],
  ["iteration", "∞"],
] as const;
const steps = ["signin", "funding", "trade"] as const;
const useCases = [
  ["compare", "start", "control"],
  ["funding", "wallet", "learn"],
] as const;
const comparison = ["walletSetup", "networkFees", "googleLogin", "rupiahPreview"] as const;
async function SectionHeading({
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

function HighlightCard({
  title,
  children,
  icon = "✦",
}: {
  title: string;
  children: ReactNode;
  icon?: string;
}) {
  return (
    <article className={styles.panel}>
      <span className={styles.panelIcon} aria-hidden="true">
        {icon}
      </span>
      <h3>{title}</h3>
      <p>{children}</p>
    </article>
  );
}

async function LandingAbout() {
  const t = await getTranslations("landing.goldify.about");
  return (
    <section id="tentang" className={`${styles.band} ${styles.whySection}`}>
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

async function LandingFeatures() {
  const t = await getTranslations("landing.goldify.features");
  return (
    <section id="fitur" className={`${styles.band} ${styles.featuresBand}`}>
      <LandingReveal>
        <SectionHeading section="features" />
      </LandingReveal>
      <div className={styles.bento}>
        {features.map((key, index) => (
          <LandingReveal key={key} className={styles[`feature_${key}`]} delay={(index % 2) * 0.07}>
            <article className={styles.bentoCard}>
              <div className={styles.bentoCopy}>
                <h3>{t(`cards.${key}.title`)}</h3>
                <p>{t(`cards.${key}.body`)}</p>
              </div>
              {key === "dashboard" || key === "analytics" ? (
                <Image
                  src={
                    key === "dashboard"
                      ? "/landing/goldify/figma/chart-candles.svg"
                      : "/landing/goldify/figma/chart-technicals.svg"
                  }
                  alt=""
                  width={708}
                  height={300}
                  className={styles.bentoChart}
                />
              ) : null}
              {key === "control" ? (
                <div className={styles.controlArt} aria-hidden="true">
                  <Image
                    className={styles.controlGlow}
                    src="/landing/goldify/figma/feature-glow.svg"
                    alt=""
                    width={460}
                    height={320}
                  />
                  <Image
                    className={styles.controlBeam}
                    src="/landing/goldify/figma/feature-beam.svg"
                    alt=""
                    width={150}
                    height={220}
                  />
                  <Image
                    className={styles.controlPill}
                    src="/landing/goldify/figma/feature-pill.svg"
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
                      src="/landing/goldify/figma/feature-banner.svg"
                      alt="1stocks"
                      width={420}
                      height={76}
                    />
                  </div>
                </div>
              ) : null}
            </article>
          </LandingReveal>
        ))}
      </div>
    </section>
  );
}

async function LandingProcess() {
  const t = await getTranslations("landing.goldify.process");
  return (
    <LandingStickySequence
      id="cara-kerja"
      aside={
        <div className={styles.processAside}>
          <h2 id="cara-kerja-title">{t("start")}</h2>
          <p>{t("intro")}</p>
          <Image
            src="/landing/goldify/figma/process-rocket.png"
            alt=""
            width={416}
            height={304}
            sizes="208px"
          />
          <Button nativeButton={false} render={<a href="#mulai" />} className={styles.primaryCta}>
            {t("cta")}
          </Button>
        </div>
      }
      cards={steps.map((key, index) => (
        <article key={key} className={styles.sequenceArticle}>
          {index === 0 ? (
            <header className={styles.sequenceHeading}>
              <span className={styles.kicker}>{t("badge")}</span>
              <h2 className={styles.display}>{t("title")}</h2>
              <p>{t("description")}</p>
            </header>
          ) : null}
          <h3>{t(`steps.${key}.title`)}</h3>
          <p>{t(`steps.${key}.body`)}</p>
          <div className={styles.processPreview}>
            <div className={styles.processPreviewContent}>
              <strong>{t(`steps.${key}.preview`)}</strong>
              <Button
                variant="outline"
                nativeButton={false}
                render={
                  <Link
                    href={
                      key === "signin" ? "/#mulai" : key === "funding" ? "/deposit" : "/stocks/aapl"
                    }
                  />
                }
              >
                {t(`steps.${key}.action`)}
              </Button>
            </div>
          </div>
        </article>
      ))}
    />
  );
}

export async function LandingSections() {
  const t = await getTranslations("landing.goldify");
  return (
    <>
      <LandingAbout />
      <LandingFeatures />
      <section className={`${styles.band} ${styles.valuesBand}`}>
        <LandingReveal>
          <SectionHeading section="values" />
        </LandingReveal>
        <div className={styles.valuesGrid}>
          {values.map(([key, icon], index) => (
            <LandingReveal key={key} delay={(index % 3) * 0.07}>
              <HighlightCard icon={icon} title={t(`values.cards.${key}.title`)}>
                {t(`values.cards.${key}.body`)}
              </HighlightCard>
            </LandingReveal>
          ))}
        </div>
      </section>
      <LandingProcess />
      <section className={styles.integrationsBand}>
        <LandingReveal>
          <SectionHeading section="integrations" />
        </LandingReveal>
        <LandingReveal>
          <LandingEcosystem />
        </LandingReveal>
      </section>
      <section className={`${styles.band} ${styles.scenariosBand}`}>
        <LandingReveal>
          <SectionHeading section="testimonials" />
        </LandingReveal>
        <div className={styles.scenarios}>
          {useCases.map((row) => (
            <div key={row[0]} className={styles.scenarioRow}>
              {row.map((key, index) => (
                <LandingReveal key={key} delay={index * 0.07}>
                  <HighlightCard title={t(`testimonials.cards.${key}.title`)}>
                    {t(`testimonials.cards.${key}.body`)}
                  </HighlightCard>
                </LandingReveal>
              ))}
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
