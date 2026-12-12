"use client";

import { createContext, useContext, useMemo } from "react";
import { localeDirection, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/types";

interface I18nContextValue {
  locale: Locale;
  direction: "rtl" | "ltr";
  dictionary: Dictionary;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({
  locale,
  dictionary,
  children,
}: {
  locale: Locale;
  dictionary: Dictionary;
  children: React.ReactNode;
}) {
  const value = useMemo(
    () => ({
      locale,
      direction: localeDirection(locale),
      dictionary,
    }),
    [locale, dictionary],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used within an I18nProvider");
  }
  return context;
}
