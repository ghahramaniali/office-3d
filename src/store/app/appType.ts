export type SidebarDesktopMode = "open" | "closed";

export interface AppInitialDataType {
  sidebarDesktopMode: SidebarDesktopMode;
}

export interface AppStoreType extends AppInitialDataType {
  setSidebarDesktopMode: (mode: SidebarDesktopMode) => void;
  reset: () => void;
}
