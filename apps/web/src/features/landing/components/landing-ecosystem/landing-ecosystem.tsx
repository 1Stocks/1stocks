import { SectionHeading } from "../section-heading";
import { IntegrationTracks } from "./components/integration-tracks";
import styles from "../landing-logo-track/landing-logo-track.module.css";

export function LandingEcosystem() {
  return (
    <section className={styles.integrationsBand}>
      <SectionHeading section="integrations" />
      <IntegrationTracks />
    </section>
  );
}
