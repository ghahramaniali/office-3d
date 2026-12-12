import styles from "./Spinner.module.css";
import type { SpinnerProps } from "./types";

export function Spinner({ label, overlay = "page" }: SpinnerProps) {
  return (
    <div
      className={overlay === "page" ? styles.page : styles.container}
      role="status"
      aria-label={label}
    >
      <div className={styles.spinner}>
        <span className={styles.ring} />
        <span className={styles.ring} />
        <span className={styles.ring} />
      </div>
      {label && <p className={styles.label}>{label}</p>}
    </div>
  );
}
