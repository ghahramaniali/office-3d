import type { ToastItem, ToastOptions, ToastVariant } from "./types";

export const MAX_TOASTS = 4;
export const LEAVE_MS = 200;

const DURATION: Record<ToastVariant, number> = {
  success: 3600,
  error: 5600,
  warning: 4800,
  info: 4200,
};

export function createToastId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function resolveToast(
  message: string,
  options: ToastOptions | undefined,
  variant: ToastVariant,
): Omit<ToastItem, "id"> {
  const resolvedVariant = options?.variant ?? variant;

  return {
    title: options?.title,
    description: message,
    variant: resolvedVariant,
    duration: options?.duration ?? DURATION[resolvedVariant],
  };
}
