import { LandingActionLabel } from "../landing-action-label";
import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { LandingStickySequence } from "../landing-sticky-sequence";
import styles from "./landing-resources.module.css";
import layout from "../../landing.module.css";

const resources = [
  { key: "outlook", href: "/stocks/aapl", image: "/landing/illustrations/apple-mascot.webp" },
  { key: "issuers", href: "/stocks/aapl/why", image: "/landing/illustrations/issuer-mascot.webp" },
  { key: "strategy", href: "/markets", image: "/landing/illustrations/market-mascot.webp" },
] as const;

export async function LandingResources() {
  const t = await getTranslations("landing.goldify");
  return (
    <LandingStickySequence
      id="edukasi"
      aside={
        <>
          <span className={layout.kicker}>{t("blogs.badge")}</span>
          <h2 id="edukasi-title" className={layout.display}>
            {t("blogs.title")}
          </h2>
          <p>{t("blogs.intro")}</p>
          <Button nativeButton={false} render={<Link href="/help" />} className={layout.primaryCta}>
            <LandingActionLabel>{t("blogs.cta")}</LandingActionLabel>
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
            <span className={styles.category}>{t(`blogs.cards.${key}.category`)}</span>
          </div>
          <Image
            src={image}
            alt=""
            width={520}
            height={392}
            sizes="(max-width: 480px) calc(100vw - 64px), 200px"
          />
        </article>
      ))}
    />
  );
}
