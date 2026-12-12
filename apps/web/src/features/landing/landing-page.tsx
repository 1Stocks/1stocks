import { SkipLink } from "@/components/common/skip-link";
import { LandingAbout } from "./components/landing-about";
import { LandingCta } from "./components/landing-cta";
import { LandingEcosystem } from "./components/landing-ecosystem";
import { LandingFeatures } from "./components/landing-features";
import { LandingFooter } from "./components/landing-footer";
import { LandingHero } from "./components/landing-hero";
import { LandingInformation } from "./components/landing-information";
import { LandingMarquee } from "./components/landing-marquee";
import { LandingNavbar } from "./components/landing-navbar";
import { LandingProcess } from "./components/landing-process";
import { LandingResources } from "./components/landing-resources";
import { LandingScenarios } from "./components/landing-scenarios";
import { LandingValues } from "./components/landing-values";
import { LandingCalculatorProvider } from "./landing-calculator-context";
import styles from "./landing.module.css";

export function LandingPage() {
  return (
    <div className={styles.goldify}>
      <SkipLink />
      <LandingNavbar />
      <main id="app-content" tabIndex={-1}>
        <LandingHero />
        <LandingMarquee />
        <LandingAbout />
        <LandingFeatures />
        <LandingValues />
        <LandingProcess />
        <LandingEcosystem />
        <LandingScenarios />
        <LandingCalculatorProvider>
          <LandingInformation />
        </LandingCalculatorProvider>
        <LandingResources />
        <LandingCta />
      </main>
      <LandingFooter />
    </div>
  );
}
