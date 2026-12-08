"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import styles from "../../../../landing.module.css";

const spring = { stiffness: 140, damping: 28, mass: 0.6 };

export function HeroShowcase({ preview }: { preview: ReactNode }) {
  const { scrollY } = useScroll();
  const progress = useSpring(scrollY, spring);
  const rotateX = useTransform(progress, [0, 620], [24, 0]);
  const leftY = useTransform(progress, [0, 920], [0, 105]);
  const rightY = useTransform(progress, [0, 920], [0, -105]);

  return (
    <div className={styles.showcase}>
      <motion.div
        className={styles.dashboardTilt}
        data-goldify-dashboard
        style={{ rotateX: rotateX }}
      >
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
            src="/landing/goldify/figma/hero-coin-left.png"
            alt=""
            width={507}
            height={534}
            priority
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
            src="/landing/goldify/figma/hero-coin-right.png"
            alt=""
            width={520}
            height={582}
            priority
          />
        </div>
      </motion.div>
    </div>
  );
}
