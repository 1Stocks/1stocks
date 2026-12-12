"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import styles from "../../landing-hero.module.css";

const spring = { stiffness: 140, damping: 28, mass: 0.6 };

export function HeroShowcase({ preview }: { preview: ReactNode }) {
  const { scrollY } = useScroll();
  const progress = useSpring(scrollY, spring);
  const rotateX = useTransform(progress, [0, 220], [24, 0]);
  const leftY = useTransform(progress, [0, 920], [0, 20]);
  const rightY = useTransform(progress, [0, 920], [0, -20]);

  return (
    <div id="mulai" className={styles.showcase}>
      <motion.div className={styles.dashboardTilt} data-goldify-dashboard style={{ rotateX }}>
        {preview}
      </motion.div>
      <motion.div
        className={styles.coinLeft}
        data-goldify-coin="left"
        aria-hidden="true"
        style={{ y: leftY }}
      >
        <div className={styles.floatingCoin}>
          <Image
            src="/landing/illustrations/hero-coin-a.webp"
            alt=""
            width={507}
            height={534}
            sizes="220px"
          />
        </div>
      </motion.div>
      <motion.div
        className={styles.coinRight}
        data-goldify-coin="right"
        aria-hidden="true"
        style={{ y: rightY }}
      >
        <div className={styles.floatingCoin}>
          <Image
            src="/landing/illustrations/hero-coin-b.webp"
            alt=""
            width={520}
            height={582}
            sizes="240px"
          />
        </div>
      </motion.div>
    </div>
  );
}
