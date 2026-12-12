import { LandingActionLabel } from "../landing-action-label";
import { ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { LandingEntry } from "../landing-entry";
import { HeroShowcase } from "./components/hero-showcase";
import { DashboardPreview } from "./components/dashboard-preview";
import styles from "./landing-hero.module.css";
import layout from "../../landing.module.css";

export async function LandingHero() {
  const t = await getTranslations("landing.goldify");
  return (
    <section className={styles.hero} aria-labelledby="landing-title">
      <div className={styles.heroBeams} aria-hidden="true" />
      <div className={styles.heroCopy}>
        <span className={layout.kicker}>{t("hero.badge")}</span>
        <h1 id="landing-title" className={styles.heroTitle}>
          {[t("hero.title"), t("hero.accent")].map((line, lineIndex) => (
            <Fragment key={line}>
              {lineIndex > 0 ? <br /> : null}
              {line.split(" ").map((word, index) => (
                <Fragment key={index}>
                  {index > 0 ? " " : null}
                  <span
                    style={{ "--word-delay": lineIndex * 130 + index * 52 + "ms" } as CSSProperties}
                  >
                    {word}
                  </span>
                </Fragment>
              ))}
            </Fragment>
          ))}
        </h1>
        <p className={styles.heroIntro}>{t("hero.intro")}</p>
        <div id="masuk" className={styles.heroActions}>
          <LandingEntry />
          <Button
            variant="outline"
            className={layout.secondaryCta}
            nativeButton={false}
            render={<a href="#cara-kerja" />}
          >
            <LandingActionLabel>{t("hero.how")}</LandingActionLabel>{" "}
            <ArrowUpRight aria-hidden="true" data-icon="inline-end" />
          </Button>
        </div>
      </div>
      <HeroShowcase preview={<DashboardPreview />} />
      <div className={styles.heroMist} aria-hidden="true" />
    </section>
  );
}
import { Fragment, type CSSProperties } from "react";
