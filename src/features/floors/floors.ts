import type { Floor } from "@/types/floor";

/**
 * GitHub Company office: ground floor and first floor.
 * modelPath -> public/models/*.glb
 * bgImage   -> public/images/building/*.png
 */
export const FLOORS: Floor[] = [
  {
    slug: "floor1",
    path: "/floors/floor1",
    floorKey: "ground",
    modelPath: "/models/office.glb",
    bgImage: "/images/building/ground.png",
    sectionKeys: ["reception", "lobby", "meeting", "waiting"],
  },
  {
    slug: "floor2",
    path: "/floors/floor2",
    floorKey: "first",
    modelPath: "/models/office2.glb",
    bgImage: "/images/building/first.png",
    sectionKeys: ["workspace", "engineering", "management", "break"],
  },
];

/** Stack for the home page: upper floor on top, ground floor at the bottom. */
export const BUILDING_STACK: Floor[] = [...FLOORS].reverse();

const FLOOR_BY_SLUG = Object.fromEntries(
  FLOORS.map((floor) => [floor.slug, floor]),
) as Record<string, Floor>;

export function getFloorBySlug(slug: string | undefined): Floor | null {
  if (!slug) return null;
  return FLOOR_BY_SLUG[slug] ?? null;
}
