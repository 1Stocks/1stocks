import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Button, buttonVariants } from "@/components/ui/button";
import { LandingEntry } from "../landing-entry";
import { LandingReveal } from "../landing-reveal";
import { LandingStickySequence } from "../landing-sticky-sequence";
import styles from "../../landing.module.css";

const resources = [
  { key: "outlook", href: "/stocks/aapl", image: "/landing/goldify/figma/learn-outlook.png" },
  { key: "issuers", href: "/stocks/aapl/why", image: "/landing/goldify/figma/learn-issuers.png" },
  { key: "strategy", href: "/markets", image: "/landing/goldify/figma/learn-strategy.png" },
] as const;

export async function LandingResources() {
  const t = await getTranslations("landing.goldify");
  return (
    <>
      <LandingStickySequence
        id="edukasi"
        aside={
          <>
            <span className={styles.kicker}>{t("blogs.badge")}</span>
            <h2 id="edukasi-title" className={styles.display}>
              {t("blogs.title")}
            </h2>
            <p>{t("blogs.intro")}</p>
            <Button
              nativeButton={false}
              render={<Link href="/help" />}
              className={styles.primaryCta}
            >
              {t("blogs.cta")}
            </Button>
          </>
        }
        cards={resources.map(({ key, href, image }) => (
          <article key={key} className={styles.blogArticle}>
            <div>
              <h3>
                <Link href={href}>{t(`blogs.cards.${key}.title`)}</Link>
              </h3>
              <p>{t(`blogs.cards.${key}.body`)}</p>
              <span className={styles.kicker}>{t(`blogs.cards.${key}.category`)}</span>
            </div>
            <Image
              src={image}
              alt=""
              width={1280}
              height={960}
              sizes="(max-width: 680px) 135px, 260px"
            />
          </article>
        ))}
      />
      <section className={styles.endCta} aria-labelledby="landing-cta-title">
        <LandingReveal className={styles.endCtaCopy}>
          <span className={styles.kicker}>{t("cta.badge")}</span>
          <h2 id="landing-cta-title" className={styles.display}>
            <span>{t("cta.title")}</span>
          </h2>
          <p className={styles.endCtaIntro}>{t("cta.intro")}</p>
          <div className={styles.endCtaActions}>
            <LandingEntry label={t("cta.action")} icon={<span aria-hidden="true">✦</span>} />
            <a
              href="#fitur"
              className={buttonVariants({ variant: "outline", className: styles.secondaryCta })}
            >
              {t("cta.viewFeatures")} <span aria-hidden="true">↗</span>
            </a>
          </div>
        </LandingReveal>
        <div className={styles.endCoin} aria-hidden="true">
          <Image
            src="/landing/goldify/figma/cta-coin.png"
            alt=""
            width={1040}
            height={540}
            sizes="(max-width: 568px) calc(100vw - 48px), 520px"
          />
        </div>
      </section>
    </>
  );
}
