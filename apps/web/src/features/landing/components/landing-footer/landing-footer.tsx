import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { LandingLanguage } from "../landing-language";
import { LandingReveal } from "../landing-reveal";
import styles from "./landing-footer.module.css";
import layout from "../../landing.module.css";

const navigation = [
  {
    label: "pages",
    links: [
      { href: "/", label: "footer.home" },
      { href: "#tentang", label: "nav.about" },
      { href: "#fitur", label: "nav.features" },
      { href: "#harga", label: "nav.price" },
      { href: "#edukasi", label: "nav.education" },
    ],
  },
  {
    label: "product",
    links: [
      { href: "/stocks/aapl", label: "footer.markets" },
      { href: "/deposit", label: "footer.funding" },
      { href: "/markets", label: "footer.catalog" },
    ],
  },
  {
    label: "support",
    links: [
      { href: "#footer-risk", label: "footer.risk" },
      { href: "#faq", label: "nav.faq" },
      { href: "/help", label: "footer.help" },
    ],
  },
] as const;

function getNewsletterSignupUrl() {
  const configured = process.env.NEWSLETTER_SIGNUP_URL?.trim();
  if (!configured || !URL.canParse(configured)) return undefined;
  const url = new URL(configured);
  return url.protocol === "https:" && !url.username && !url.password ? url.href : undefined;
}

export async function LandingFooter() {
  const t = await getTranslations("landing.goldify");
  const signupUrl = getNewsletterSignupUrl();
  return (
    <footer className={styles.footer} id="disclaimer">
      <div className={styles.footerInner}>
        <LandingReveal className={styles.footerIntro}>
          <Link className={styles.footerBrand} href="/" aria-label="1stocks">
            <Image src="/landing/illustrations/footer-brand.svg" alt="" width={423} height={120} />
          </Link>
          <div>
            <h2>{t("footer.title")}</h2>
            <p id="footer-risk">{t("footer.disclaimer")}</p>
          </div>
        </LandingReveal>
        <div className={styles.footerLinks}>
          <LandingReveal className={styles.footerUpdates}>
            <h3>{t(signupUrl ? "footer.newsletter.title" : "footer.newsletter.fallbackTitle")}</h3>
            <a href={signupUrl ?? "#edukasi"} className={layout.secondaryCta}>
              {t(signupUrl ? "footer.newsletter.subscribe" : "footer.newsletter.fallbackLink")}
            </a>
          </LandingReveal>
          <nav aria-label={t("footer.nav")} className={styles.footerNav}>
            {navigation.map(({ label, links }, index) => (
              <LandingReveal key={label} delay={index * 0.06}>
                <h3>{t(`footer.groups.${label}`)}</h3>
                <ul>
                  {links.map(({ href, label: linkLabel }) => (
                    <li key={href}>
                      <Link href={href}>{t(linkLabel)}</Link>
                    </li>
                  ))}
                </ul>
              </LandingReveal>
            ))}
          </nav>
        </div>
        <div className={styles.footerBottom}>
          <span>© {new Date().getFullYear()} 1stocks</span>
          <LandingLanguage />
        </div>
      </div>
    </footer>
  );
}
