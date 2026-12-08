import Image from "next/image";
import type { CSSProperties } from "react";
import styles from "../../landing.module.css";
import { brandLogos, type LandingBrand } from "./landing-brand-logos";

type LandingLogoTrackProps = {
  kind: "partners" | "payments" | "markets";
  brands: readonly LandingBrand[];
};

const copies = [0, 1, 2, 3];

export function LandingLogoTrack({ kind, brands }: LandingLogoTrackProps) {
  const isPartners = kind === "partners";
  const lane = isPartners ? brands : [...brands, ...brands.slice(0, 2)];

  return (
    <div
      className={styles.marqueeTrack}
      data-logo-track={kind}
      data-goldify-marquee={isPartners || undefined}
      aria-hidden="true"
    >
      {copies.map((copy) => (
        <div key={copy} className={styles.marqueeLane}>
          {lane.map((brand, index) => {
            const logo = brandLogos[brand];
            return (
              <span key={brand + "-" + index} className={styles.marqueeTile}>
                <span
                  className={styles.marqueeLogo}
                  style={{ "--marquee-logo-ratio": logo.width / logo.height } as CSSProperties}
                  data-light-background={
                    ("lightBackground" in logo && logo.lightBackground) || undefined
                  }
                >
                  <Image
                    src={"/landing/goldify/brands/" + logo.file}
                    alt=""
                    width={logo.width}
                    height={logo.height}
                    unoptimized
                  />
                </span>
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}
