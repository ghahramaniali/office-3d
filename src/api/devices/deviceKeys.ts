export const deviceKeys = {
  all: ["devices"] as const,
  list: (params: Record<string, unknown> = {}) => ["devices", "list", params] as const,
  detail: (id: string) => ["devices", id] as const,
  types: () => ["devices", "types"] as const,
  mesh: {
    all: ["devices", "mesh"] as const,
    list: (params: { floorSlug?: string } = {}) =>
      ["devices", "mesh", "list", params] as const,
    detail: (id: string) => ["devices", "mesh", id] as const,
    byMeshId: (floorSlug: string, meshId: string) =>
      ["devices", "mesh", "by-mesh", floorSlug, meshId] as const,
  },
};
