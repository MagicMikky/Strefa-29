"use client";

import { useSyncExternalStore, useRef } from "react";
import { usePathname } from "next/navigation";
import { useTranslation } from "./locale-provider";
import { locales, localeNames, localizeHref } from "@/lib/i18n/config";

function subscribe(callback: () => void) {
  window.addEventListener("hashchange", callback);
  window.addEventListener("popstate", callback);
  return () => {
    window.removeEventListener("hashchange", callback);
    window.removeEventListener("popstate", callback);
  };
}
const getSuffix = () => window.location.search + window.location.hash;
const getServerSuffix = () => "";

export function LanguageSwitcher() {
  const { locale, t } = useTranslation();
  const pathname = usePathname();
  const suffix = useSyncExternalStore(subscribe, getSuffix, getServerSuffix);
  const ref = useRef<HTMLDetailsElement>(null);
  return <details className="language-switch" ref={ref} onKeyDown={(event) => {
    if (event.key === "Escape" && ref.current) {
      ref.current.open = false;
      ref.current.querySelector("summary")?.focus();
    }
  }}>
    <summary aria-label={`${t("Język strony")}: ${locale.toUpperCase()}`}><span aria-hidden="true">◎</span> {locale.toUpperCase()} <span aria-hidden="true">⌄</span></summary>
    <nav className="language-switch__options" aria-label={t("Język strony")}>
      {locales.map((language) => <a key={language} href={localizeHref(pathname, language) + suffix}
        hrefLang={language} lang={language} aria-current={locale === language ? "true" : undefined}>
        <span>{language.toUpperCase()}</span> {localeNames[language]}
      </a>)}
    </nav>
  </details>;
}
