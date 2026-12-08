import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { LandingEntry } from "../landing-entry";
import { HeroShowcase } from "./components/hero-showcase";
import { DashboardPreview } from "./components/dashboard-preview";
import { LandingNavigation } from "./components/landing-navigation";
import styles from "../../landing.module.css";

const navigation = [
  ["about", "#tentang"],
  ["features", "#fitur"],
  ["price", "#harga"],
  ["education", "#edukasi"],
  ["faq", "#faq"],
] as const;

export async function LandingHero() {
  const t = await getTranslations("landing.goldify");
  return (
    <section className={styles.hero} aria-labelledby="landing-title">
      <div className={styles.heroBeams} aria-hidden="true" />
      <header className={`${styles.navbar} relative z-10`}>
        <Link href="/" aria-label="1stocks">
          <Image src="/brand/logo-dark.svg" width={99} height={28} alt="" priority />
        </Link>
        <LandingNavigation
          label={t("nav.label")}
          startLabel={t("start")}
          items={navigation.map(([key, href]) => ({ href, label: t(`nav.${key}`) }))}
        />
      </header>
      <div className={styles.heroCopy} id="mulai">
        <span className={styles.kicker}>{t("hero.badge")}</span>
        <h1 id="landing-title" className={styles.heroTitle}>
          {t("hero.title")}
          <br />
          {t("hero.accent")}
        </h1>
        <p className={styles.heroIntro}>{t("hero.intro")}</p>
        <div className="mt-5 flex min-h-[50px] flex-wrap items-center justify-center gap-3">
          <LandingEntry />
          <Button
            variant="outline"
            className={styles.secondaryCta}
            nativeButton={false}
            render={<a href="#cara-kerja" />}
          >
            {t("hero.how")} <span aria-hidden="true">↗</span>
          </Button>
        </div>
      </div>
      <HeroShowcase preview={<DashboardPreview />} />
      <div className={styles.heroMist} aria-hidden="true" />
    </section>
  );
}
