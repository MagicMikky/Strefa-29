"use client";

import { createContext, useContext, type ReactNode } from "react";
import { translator, type Locale } from "@/lib/i18n/shared";

const LocaleContext = createContext<Locale>("pl");
export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}
export function useTranslation() {
  const locale = useContext(LocaleContext);
  return { locale, t: translator(locale) };
}
