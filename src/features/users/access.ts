import type { AuthUser } from "@/api/auth/authTypes";
import { FLOORS } from "@/features/floors/floors";
import type { Floor } from "@/types/floor";

export function isAdmin(user?: AuthUser | null) {
  return Boolean(user?.isMainAdmin || user?.role === "Admin");
}

export function allowedFloorSlugs(user?: AuthUser | null) {
  if (!user) return [];
  if (isAdmin(user)) return FLOORS.map((floor) => floor.slug);
  return user.floorSlugs ?? [];
}

export function canAccessFloor(user: AuthUser | null | undefined, slug: string) {
  return allowedFloorSlugs(user).includes(slug);
}

export function allowedFloors(user?: AuthUser | null): Floor[] {
  const slugs = new Set(allowedFloorSlugs(user));
  return FLOORS.filter((floor) => slugs.has(floor.slug));
}

export function displayName(user?: AuthUser | null) {
  if (!user) return "";
  return user.name?.trim() || `${user.firstName} ${user.lastName}`.trim() || user.email;
}
