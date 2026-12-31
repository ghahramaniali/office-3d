"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type {
  TablePagePreferences,
  TablePreferencesInitialDataType,
  TablePreferencesStoreType,
} from "./tablePreferencesType";

const defaultPagePreferences: TablePagePreferences = {
  rowCount: 10,
  filters: {},
};

const initialState: TablePreferencesInitialDataType = {
  pages: {},
};

function pageState(
  pages: Record<string, TablePagePreferences>,
  page: string,
): TablePagePreferences {
  return pages[page] ?? defaultPagePreferences;
}

export const useTablePreferencesStore = create<TablePreferencesStoreType>()(
  persist(
    (set) => ({
      ...initialState,

      setRowCount: (page, rowCount) =>
        set((state) => ({
          pages: {
            ...state.pages,
            [page]: {
              ...pageState(state.pages, page),
              rowCount,
            },
          },
        })),

      setFilters: (page, filters) =>
        set((state) => ({
          pages: {
            ...state.pages,
            [page]: {
              ...pageState(state.pages, page),
              filters,
            },
          },
        })),

      resetPage: (page) =>
        set((state) => {
          const nextPages = { ...state.pages };
          delete nextPages[page];
          return { pages: nextPages };
        }),

      reset: () => set(initialState),
    }),
    {
      name: "table-preferences-store",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
