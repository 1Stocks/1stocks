"use client";

import { useRef } from "react";
import Image from "next/image";
import { useInView } from "motion/react";
import { describeBrands, LandingLogoTrack, type LandingBrand } from "../../../landing-logo-track";
import styles from "../../../landing-logo-track/landing-logo-track.module.css";

const payments = [
  "mandiri",
  "qris",
  "bca",
  "bni",
  "bri",
  "visa",
  "mastercard",
  "gopay",
  "ovo",
] as const satisfies readonly LandingBrand[];
const markets = [
  "solana",
  "idrx",
  "usdc",
  "usdt",
  "ondo",
  "xstocks",
  "binance",
  "apple",
  "google",
] as const satisfies readonly LandingBrand[];
const integrations = describeBrands([...payments, ...markets]);

export function IntegrationTracks() {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { amount: 0.15 });

  return (
    <div
      ref={ref}
      className={styles.ecosystem}
      data-ecosystem-visible={visible}
      role="img"
      aria-label={integrations}
    >
      <div className={styles.ecosystemRows} aria-hidden="true">
        <LandingLogoTrack kind="payments" brands={payments} />
        <LandingLogoTrack kind="markets" brands={markets} />
      </div>
      <Image
        className={styles.integrationHub}
        src="/landing/illustrations/ecosystem-hub.webp"
        alt=""
        width={488}
        height={488}
        sizes="(max-width: 760px) 128px, 244px"
      />
    </div>
  );
}
