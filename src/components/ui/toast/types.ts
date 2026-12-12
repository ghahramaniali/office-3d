export type ToastVariant = "success" | "error" | "warning" | "info";

export interface ToastOptions {
  title?: string;
  duration?: number;
  variant?: ToastVariant;
}

export interface ToastPayload extends ToastOptions {
  description: string;
}

export interface ToastItem {
  id: string;
  title?: string;
  description: string;
  variant: ToastVariant;
  duration: number;
}
