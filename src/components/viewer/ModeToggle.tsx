"use client";

import { useI18n } from "@/i18n/I18nProvider";
import styles from "./ModeToggle.module.css";

export type ViewMode = "action" | "edit";

interface ModeToggleProps {
  mode: ViewMode;
  onModeChange: (mode: ViewMode) => void;
}

export function ModeToggle({ mode, onModeChange }: ModeToggleProps) {
  const { dictionary } = useI18n();
  const copy = dictionary.viewer;

  return (
    <div className={styles.toggle} role="tablist" aria-label={copy.modeLabel}>
      <button
        type="button"
        role="tab"
        aria-selected={mode === "action"}
        className={`${styles.button} ${mode === "action" ? styles.active : ""}`}
        onClick={() => onModeChange("action")}
      >
        {copy.actionMode}
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={mode === "edit"}
        className={`${styles.button} ${mode === "edit" ? styles.active : ""}`}
        onClick={() => onModeChange("edit")}
      >
        {copy.editMode}
      </button>
    </div>
  );
}
