"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { useToastStore } from "./toastStore";
import type { ToastItem, ToastVariant } from "./types";
import { LEAVE_MS } from "./utils";
import styles from "./Toast.module.css";

const VARIANT_CLASS: Record<ToastVariant, string> = {
  success: styles.success,
  error: styles.error,
  warning: styles.warning,
  info: styles.info,
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <ToastViewport />
    </>
  );
}

function ToastViewport() {
  const toasts = useToastStore((state) => state.toasts);

  if (toasts.length === 0) return null;

  return (
    <div className={styles.viewport}>
      {toasts.map((item) => (
        <ToastCard key={item.id} item={item} />
      ))}
    </div>
  );
}

function ToastCard({ item }: { item: ToastItem }) {
  const dismiss = useToastStore((state) => state.dismiss);
  const { dictionary } = useI18n();
  const [leaving, setLeaving] = useState(false);
  const [paused, setPaused] = useState(false);
  const remaining = useRef(item.duration);
  const startedAt = useRef(0);

  const close = useCallback(() => setLeaving(true), []);

  useEffect(() => {
    if (item.duration <= 0 || paused || leaving) return;

    startedAt.current = Date.now();
    const timer = window.setTimeout(close, remaining.current);
    return () => {
      remaining.current = Math.max(
        0,
        remaining.current - (Date.now() - startedAt.current),
      );
      window.clearTimeout(timer);
    };
  }, [close, item.duration, item.id, leaving, paused]);

  useEffect(() => {
    if (!leaving) return;

    const timer = window.setTimeout(() => dismiss(item.id), LEAVE_MS);
    return () => window.clearTimeout(timer);
  }, [dismiss, item.id, leaving]);

  const assertive = item.variant === "error" || item.variant === "warning";

  return (
    <article
      className={`${styles.toast} ${VARIANT_CLASS[item.variant]} ${
        leaving ? styles.leaving : ""
      } ${paused ? styles.paused : ""}`}
      role={assertive ? "alert" : "status"}
      style={{ "--duration": `${item.duration}ms` } as React.CSSProperties}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={(event) => {
        if (event.currentTarget.contains(event.target)) setPaused(true);
      }}
      onBlur={(event) => {
        const next = event.relatedTarget;
        if (!(next instanceof Node) || !event.currentTarget.contains(next)) {
          setPaused(false);
        }
      }}
    >
      <span className={styles.icon} aria-hidden="true">
        <VariantIcon variant={item.variant} />
      </span>
      <div className={styles.copy}>
        {item.title && <p className={styles.title}>{item.title}</p>}
        <p className={item.title ? styles.description : styles.title}>
          {item.description}
        </p>
      </div>
      <button type="button" className={styles.close} onClick={close} aria-label={dictionary.common.close}>
        <CloseIcon />
      </button>
      {item.duration > 0 && <span className={styles.progress} aria-hidden="true" />}
    </article>
  );
}

function VariantIcon({ variant }: { variant: ToastVariant }) {
  if (variant === "success") {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path
          d="M20 6L9 17l-5-5"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (variant === "error") {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
        <path
          d="M15 9L9 15M9 9l6 6"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (variant === "warning") {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path
          d="M12 3.5l9 16H3l9-16z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M12 10v4"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="12" cy="16.5" r="1" fill="currentColor" />
      </svg>
    );
  }

  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
      <path
        d="M12 11v5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="12" cy="8" r="1" fill="currentColor" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6 6l12 12M18 6L6 18"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
