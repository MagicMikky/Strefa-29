"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { Locale } from "@/lib/i18n/config";
import { createTranslator, interpolate } from "@/lib/i18n/runtime";

type LanguageContext = { locale: Locale; dictionary: Readonly<Record<string, string>> };
const LocaleContext = createContext<LanguageContext>({ locale: "pl", dictionary: {} });
export function LocaleProvider({ locale, dictionary, children }: LanguageContext & { children: ReactNode }) {
  const value = useMemo(() => ({ locale, dictionary }), [locale, dictionary]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}
export function useTranslation() {
  const { locale, dictionary } = useContext(LocaleContext);
  const t = useMemo(() => createTranslator(dictionary), [dictionary]);
  return { locale, t, format: (key: string, values: Record<string, string | number>) => interpolate(t(key), values) };
}
