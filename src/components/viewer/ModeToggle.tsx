"use client";

import styles from "./ModeToggle.module.css";

type ViewMode = "action" | "edit";

interface ModeToggleProps {
  mode: ViewMode;
  onModeChange: (mode: ViewMode) => void;
}

export function ModeToggle({ mode, onModeChange }: ModeToggleProps) {
  return (
    <div className={styles.toggle}>
      <button
        className={`${styles.button} ${mode === "action" ? styles.active : ""}`}
        onClick={() => onModeChange("action")}
      >
        Action Mode
      </button>
      <button
        className={`${styles.button} ${mode === "edit" ? styles.active : ""}`}
        onClick={() => onModeChange("edit")}
      >
        Edit Mode
      </button>
    </div>
  );
}
