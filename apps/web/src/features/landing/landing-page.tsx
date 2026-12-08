import { SkipLink } from "@/components/common/skip-link";
import { LandingFooter } from "./components/landing-footer";
import { LandingHero } from "./components/landing-hero";
import { LandingInformation } from "./components/landing-information";
import { LandingMarquee } from "./components/landing-marquee";
import { LandingResources } from "./components/landing-resources";
import { LandingSections } from "./components/landing-sections";
import { LandingCalculatorProvider } from "./landing-calculator-context";
import styles from "./landing.module.css";

export function LandingPage() {
  return (
    <LandingCalculatorProvider>
      <div className={styles.goldify}>
        <SkipLink />
        <main id="app-content" tabIndex={-1}>
          <LandingHero />
          <LandingMarquee />
          <LandingSections />
          <LandingInformation />
          <LandingResources />
        </main>
        <LandingFooter />
      </div>
    </LandingCalculatorProvider>
  );
}
