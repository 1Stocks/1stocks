import Link from "next/link";
import { getTranslations } from "next-intl/server";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { LandingReveal } from "../landing-reveal";
import { LandingCalculator } from "./components/landing-calculator";
import styles from "./landing-information.module.css";
import layout from "../../landing.module.css";

const topics = ["token", "issuers", "wallet", "hours", "fees"] as const;

export async function LandingInformation() {
  const t = await getTranslations("landing.welcome");
  const g = await getTranslations("landing.goldify");
  return (
    <section id="faq" className={styles.faq} aria-labelledby="faq-title">
      <LandingReveal>
        <header className={layout.sectionHeading}>
          <span className={layout.kicker}>FAQ</span>
          <h2 id="faq-title">{g("faq.title")}</h2>
          <p>{g("faq.intro")}</p>
        </header>
      </LandingReveal>
      <LandingReveal delay={0.08}>
        <Accordion multiple>
          {topics.map((topic) => (
            <AccordionItem key={topic} value={topic} className={styles.question}>
              <AccordionTrigger className={styles.questionTrigger}>
                {t(`faq.${topic}.question`)}
                <span className={styles.questionIcon} aria-hidden="true" />
              </AccordionTrigger>
              <AccordionContent className={styles.answer}>
                <p>{t(`faq.${topic}.answer`)}</p>
                {topic === "issuers" ? <Link href="/stocks/aapl">{t("assetLink")}</Link> : null}
                {topic === "fees" ? <LandingCalculator /> : null}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </LandingReveal>
    </section>
  );
}
