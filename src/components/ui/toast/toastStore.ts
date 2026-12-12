"use client";

import { create } from "zustand";
import type { ToastItem, ToastOptions, ToastPayload } from "./types";
import { createToastId, MAX_TOASTS, resolveToast } from "./utils";

interface ToastState {
  toasts: ToastItem[];
  push: (toast: ToastItem) => void;
  dismiss: (id: string) => void;
  clear: () => void;
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  push: (toast) =>
    set((state) => ({
      toasts: [...state.toasts, toast].slice(-MAX_TOASTS),
    })),
  dismiss: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    })),
  clear: () => set({ toasts: [] }),
}));

function show(message: string, options?: ToastOptions): string;
function show(payload: ToastPayload): string;
function show(input: string | ToastPayload, options?: ToastOptions): string {
  const id = createToastId();
  const toast: ToastItem =
    typeof input === "string"
      ? { id, ...resolveToast(input, options, options?.variant ?? "info") }
      : {
          id,
          ...resolveToast(input.description, input, input.variant ?? "info"),
        };

  useToastStore.getState().push(toast);
  return id;
}

export const toast = Object.assign(show, {
  success: (message: string, options?: Omit<ToastOptions, "variant">) =>
    show(message, { ...options, variant: "success" }),
  error: (message: string, options?: Omit<ToastOptions, "variant">) =>
    show(message, { ...options, variant: "error" }),
  warning: (message: string, options?: Omit<ToastOptions, "variant">) =>
    show(message, { ...options, variant: "warning" }),
  info: (message: string, options?: Omit<ToastOptions, "variant">) =>
    show(message, { ...options, variant: "info" }),
  dismiss: (id: string) => useToastStore.getState().dismiss(id),
  clear: () => useToastStore.getState().clear(),
});
