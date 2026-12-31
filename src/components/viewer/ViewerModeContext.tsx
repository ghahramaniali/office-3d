"use client";

import { createContext, useContext, useMemo, useState } from "react";
import type { ViewMode } from "./ModeToggle";

interface ViewerModeContextValue {
  mode: ViewMode;
  setMode: (mode: ViewMode) => void;
}

const ViewerModeContext = createContext<ViewerModeContextValue | null>(null);

export function ViewerModeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<ViewMode>("action");
  const value = useMemo(() => ({ mode, setMode }), [mode]);
  return (
    <ViewerModeContext.Provider value={value}>{children}</ViewerModeContext.Provider>
  );
}

export function useViewerMode() {
  return useContext(ViewerModeContext);
}
