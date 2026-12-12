export const sectionKeys = [
  "reception",
  "lobby",
  "meeting",
  "waiting",
  "workspace",
  "engineering",
  "management",
  "break",
] as const;

export type SectionKey = (typeof sectionKeys)[number];

export type FloorKey = "ground" | "first";

export interface Floor {
  /** Route segment, e.g. `/floors/floor2` */
  slug: string;
  /** Path without the locale prefix */
  path: string;
  /** Stable key used to identify the physical floor */
  floorKey: FloorKey;
  /** Public URL of the GLB model */
  modelPath: string;
  /** Public URL of the rendered building preview image */
  bgImage: string;
  sectionKeys: SectionKey[];
}
