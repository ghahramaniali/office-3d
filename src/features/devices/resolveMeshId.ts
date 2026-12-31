import type { Object3D } from "three";
import { isGenericMeshName } from "./deviceKind";

export function resolveMeshId(object: Object3D | null | undefined): string | null {
  const names: string[] = [];
  let current: Object3D | null | undefined = object;

  while (current) {
    if (current.name) names.push(current.name);
    current = current.parent;
  }

  const meaningful = names.find((name) => !isGenericMeshName(name));
  return meaningful ?? names[0] ?? null;
}
