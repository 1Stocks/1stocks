import { LandingActionLabel } from "../landing-action-label";
import { getTranslations } from "next-intl/server";
import styles from "./landing-cta.module.css";
import layout from "../../landing.module.css";
import Image from "next/image";
import { buttonVariants } from "@/components/ui/button";
import { LandingEntry } from "../landing-entry";

export async function LandingCta() {
  const t = await getTranslations("landing.goldify.cta");
  return (
    <section className={styles.endCta} aria-labelledby="landing-cta-title">
      <div className={styles.endCtaCopy}>
        <span className={layout.kicker}>{t("badge")}</span>
        <h2 id="landing-cta-title">{t("title")}</h2>
        <p className={styles.endCtaIntro}>{t("intro")}</p>
        <div className={styles.endCtaActions}>
          <LandingEntry label={t("action")} icon={<span aria-hidden="true">✦</span>} />
          <a
            href="#fitur"
            className={buttonVariants({ variant: "outline", className: layout.secondaryCta })}
          >
            <LandingActionLabel>{t("viewFeatures")}</LandingActionLabel>{" "}
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
      <div className={styles.endCoin} aria-hidden="true">
        <Image
          src="/landing/illustrations/closing-coin.webp"
          alt=""
          width={1040}
          height={540}
          sizes="(max-width: 568px) calc(100vw - 48px), 520px"
        />
      </div>
    </section>
  );
}
