export interface TablePagePreferences {
  rowCount: number;
  filters: Record<string, unknown>;
}

export interface TablePreferencesInitialDataType {
  pages: Record<string, TablePagePreferences>;
}

export interface TablePreferencesStoreType extends TablePreferencesInitialDataType {
  setRowCount: (page: string, rowCount: number) => void;
  setFilters: (page: string, filters: Record<string, unknown>) => void;
  resetPage: (page: string) => void;
  reset: () => void;
}
