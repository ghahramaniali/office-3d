"use client";

import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { getQueryClient, queryPersister } from "@/queryClientConfig";

export function AppProviders({ children }: { children: React.ReactNode }) {
  const client = getQueryClient();

  return (
    <PersistQueryClientProvider
      client={client}
      persistOptions={{ persister: queryPersister }}
    >
      {children}
    </PersistQueryClientProvider>
  );
}
