import type { CSSProperties } from "react";
import styles from "./deposit-success-mark.module.css";

export function DepositSuccessMark() {
  return (
    <div className={styles.badge} aria-hidden="true" data-deposit-success-animation>
      <div className={styles.glow} />
      <div className={styles.burst}>
        {Array.from({ length: 14 }, (_, index) => (
          <span
            key={index}
            style={
              {
                "--angle": `${index * (360 / 14)}deg`,
                "--delay": `${(index % 4) * 48}ms`,
                "--distance": `${58 + (index % 3) * 10}px`,
              } as CSSProperties
            }
          />
        ))}
      </div>
      <svg
        viewBox="0 0 120 120"
        className={styles.ring}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle className={styles.track} cx="60" cy="60" r="49" />
        <circle className={styles.arc} cx="60" cy="60" r="49" pathLength="1" />
        <path className={styles.check} d="M39 60l14 14 29-30" pathLength="1" />
      </svg>
    </div>
  );
}
