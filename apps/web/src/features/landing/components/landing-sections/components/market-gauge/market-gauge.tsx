"use client";

import { motion, useReducedMotion } from "motion/react";
import styles from "../../../../landing.module.css";

type MarketGaugeProps = {
  labels: readonly [string, string, string, string, string];
  sample: string;
  signal: string;
};

const labelPositions = [
  { x: 56, y: 244 },
  { x: 111, y: 170 },
  { x: 238, y: 120 },
  { x: 369, y: 170 },
  { x: 414, y: 244 },
];

export function MarketGauge({ labels, sample, signal }: MarketGaugeProps) {
  const reducedMotion = useReducedMotion();
  return (
    <svg className={styles.marketGauge} viewBox="0 0 480 310" role="img" aria-label={sample}>
      <g aria-hidden="true">
        <image
          href="/landing/goldify/figma/gauge-track.svg"
          x={110}
          y={154}
          width={260}
          height={130}
        />
        <image
          href="/landing/goldify/figma/gauge-fill.svg"
          x={192.13}
          y={154}
          width={157.62}
          height={68.7}
        />
        {labels.map((label, index) => {
          const { x, y } = labelPositions[index];
          return (
            <text
              key={label}
              x={x}
              y={y}
              textAnchor="middle"
              className={index === 3 ? styles.gaugeActiveLabel : styles.gaugeLabel}
            >
              {label.split("\n").map((line, lineIndex) => (
                <tspan key={line} x={x} dy={lineIndex === 0 ? 0 : 14}>
                  {line}
                </tspan>
              ))}
            </text>
          );
        })}
        <rect x="161" y="229" width="91" height="33" rx="16.5" className={styles.gaugeChip} />
        <text x="206.5" y="250" textAnchor="middle" className={styles.gaugeSignal}>
          {signal}
        </text>
        <motion.g
          className={styles.gaugeNeedle}
          data-goldify-gauge-needle
          initial={{ rotate: -46 }}
          whileInView={{ rotate: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: reducedMotion ? 0 : 0.85, ease: [0.22, 1, 0.36, 1] }}
        >
          <image
            href="/landing/goldify/figma/gauge-needle.svg"
            x={238.75}
            y={194.75}
            width={86.5}
            height={100.5}
          />
        </motion.g>
        <image
          href="/landing/goldify/figma/gauge-pivot.svg"
          x={229}
          y={284}
          width={22}
          height={22}
        />
      </g>
    </svg>
  );
}
