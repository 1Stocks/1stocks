import { getTranslations } from "next-intl/server";
import { describeBrands, LandingLogoTrack, type LandingBrand } from "../landing-logo-track";
import styles from "../landing-logo-track/landing-logo-track.module.css";

const brands = [
  "qris",
  "mandiri",
  "bca",
  "ondo",
  "xstocks",
  "binance",
  "idrx",
  "gopay",
  "visa",
] as const satisfies readonly LandingBrand[];

export async function LandingMarquee() {
  const t = await getTranslations("landing.goldify.marquee");
  return (
    <section className={styles.marqueeSection} aria-label={t("label")}>
      <p>{t("caption")}</p>
      <p className="sr-only">{describeBrands(brands)}</p>
      <div className={styles.marqueeMask} aria-hidden="true">
        <LandingLogoTrack kind="partners" brands={brands} />
      </div>
    </section>
  );
}
