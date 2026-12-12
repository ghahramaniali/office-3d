export type SpinnerOverlay = "page" | "container";

export interface SpinnerProps {
  label?: string;
  overlay?: SpinnerOverlay;
}
