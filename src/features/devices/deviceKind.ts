import type { Device, DeviceKind } from "@/types/device";

export const FAN_MODES = ["Low", "Medium", "High", "Auto"] as const;
export const FRIDGE_MODES = ["Normal", "Eco", "SuperCool", "Vacation"] as const;

export function deviceKind(device: Device | string | null | undefined): DeviceKind {
  const name = typeof device === "string" ? device : device?.deviceType.name;
  if (!name) return "unknown";

  const normalized = name.trim().toLowerCase();
  if (normalized === "light") return "light";
  if (normalized === "fridge") return "fridge";
  if (normalized === "fan" || normalized === "conditioner" || normalized === "ac") {
    return "fan";
  }
  return "unknown";
}

const GENERIC_MESH_NAMES = new Set([
  "scene",
  "root",
  "body",
  "hinge",
  "screw",
  "specs",
  "miz",
  "metaldetail",
  "tempindicator",
  "glass door.001",
]);

export function isGenericMeshName(name: string) {
  const value = name.trim().toLowerCase();
  if (!value) return true;
  if (GENERIC_MESH_NAMES.has(value)) return true;
  return /^(cube|plane|cylinder)([._]?\d+)?(_\d+)?$/i.test(value);
}
