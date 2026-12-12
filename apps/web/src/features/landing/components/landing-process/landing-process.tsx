import { LandingActionLabel } from "../landing-action-label";
import { getTranslations } from "next-intl/server";
import styles from "../landing-sticky-sequence/landing-sticky-sequence.module.css";
import layout from "../../landing.module.css";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LandingStickySequence } from "../landing-sticky-sequence";

const steps = ["signin", "funding", "trade"] as const;

export async function LandingProcess() {
  const t = await getTranslations("landing.goldify.process");
  return (
    <LandingStickySequence
      id="cara-kerja"
      aside={
        <div className={styles.processAside}>
          <h2>{t("start")}</h2>
          <p>{t("intro")}</p>
          <Image
            src="/landing/illustrations/rocket-mascot.webp"
            alt=""
            width={416}
            height={304}
            sizes="208px"
          />
          <Button nativeButton={false} render={<a href="#mulai" />} className={layout.primaryCta}>
            <LandingActionLabel>{t("cta")}</LandingActionLabel>
          </Button>
        </div>
      }
      cards={steps.map((key, index) => (
        <article key={key} className={styles.sequenceArticle}>
          {index === 0 ? (
            <header className={styles.sequenceHeading}>
              <span className={layout.kicker}>{t("badge")}</span>
              <h2 id="cara-kerja-title" className={layout.display}>
                {t("title")}
              </h2>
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
                      key === "signin" ? "/#masuk" : key === "funding" ? "/deposit" : "/stocks/aapl"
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
