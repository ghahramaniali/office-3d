"use client";

import { useI18n } from "@/i18n/I18nProvider";
import styles from "./DeviceActionPanel.module.css";

interface UnassignedMeshPanelProps {
  meshId: string;
  canAssign?: boolean;
  onClose: () => void;
  onSwitchToEdit: () => void;
}

export function UnassignedMeshPanel({
  meshId,
  canAssign = true,
  onClose,
  onSwitchToEdit,
}: UnassignedMeshPanelProps) {
  const { dictionary } = useI18n();
  const copy = dictionary.viewer;

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <div>
          <p className={styles.kicker}>{copy.unassigned}</p>
          <h3 dir="ltr">{meshId}</h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className={styles.closeButton}
          aria-label={dictionary.common.close}
        >
          ×
        </button>
      </div>
      <p className={styles.help}>{canAssign ? copy.unassignedHelp : copy.unassignedUserHelp}</p>
      {canAssign && (
        <button type="button" className={styles.primaryButton} onClick={onSwitchToEdit}>
          {copy.assignInEdit}
        </button>
      )}
    </div>
  );
}
