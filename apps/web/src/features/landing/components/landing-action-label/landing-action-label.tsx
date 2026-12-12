import styles from "../../landing.module.css";

export function LandingActionLabel({ children }: { children: string }) {
  return (
    <span className={styles.actionLabel}>
      <span>
        <span>{children}</span>
        <span aria-hidden="true">{children}</span>
      </span>
    </span>
  );
}
