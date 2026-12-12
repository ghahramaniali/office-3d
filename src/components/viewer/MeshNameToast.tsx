"use client";

import { useEffect } from "react";
import styles from "./MeshNameToast.module.css";

interface MeshNameToastProps {
  meshName: string | null;
  onClose: () => void;
}

export function MeshNameToast({ meshName, onClose }: MeshNameToastProps) {
  useEffect(() => {
    if (!meshName) return;

    // The fade-out is handled by CSS (`toastLife`), we only unmount here.
    const timer = setTimeout(onClose, 2300);
    return () => clearTimeout(timer);
  }, [meshName, onClose]);

  if (!meshName) return null;

  return (
    <div className={styles.toast} key={meshName} role="status">
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M12 2L2 7L12 12L22 7L12 2Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M2 17L12 22L22 17"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M2 12L12 17L22 12"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span dir="ltr">Mesh: {meshName}</span>
    </div>
  );
}
