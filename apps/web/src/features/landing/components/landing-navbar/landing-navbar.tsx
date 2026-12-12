import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { LandingNavigation } from "./components/landing-navigation";
import styles from "./landing-navbar.module.css";

const navigation = [
  ["about", "#tentang"],
  ["features", "#fitur"],
  ["price", "#harga"],
  ["education", "#edukasi"],
  ["faq", "#faq"],
] as const;

export async function LandingNavbar() {
  const t = await getTranslations("landing.goldify");

  return (
    <header className={styles.navbar}>
      <Link href="/" aria-label="1stocks" className={styles.brand}>
        <Image src="/brand/logo-dark.svg" width={99} height={28} alt="" preload />
      </Link>
      <LandingNavigation
        label={t("nav.label")}
        startLabel={t("start")}
        items={navigation.map(([key, href]) => ({ href, label: t(`nav.${key}`) }))}
      />
    </header>
  );
}
