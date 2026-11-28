export const locales = ["pl", "en", "de", "fr", "it", "nb"] as const;
export type Locale = (typeof locales)[number];
export const localeNames: Record<Locale, string> = {
  pl: "Polski", en: "English", de: "Deutsch", fr: "Français", it: "Italiano", nb: "Norsk bokmål",
};
export const intlLocales: Record<Locale, string> = {
  pl: "pl-PL", en: "en-GB", de: "de-CH", fr: "fr-CH", it: "it-CH", nb: "nb-NO",
};
export function isLocale(value: string | null | undefined): value is Locale {
  return locales.some((locale) => locale === value);
}
export function localeFromPath(path: string): Locale {
  const prefix = path.split(/[/?#]/)[1];
  return isLocale(prefix) ? prefix : "pl";
}
export function stripLocale(path: string): string {
  const locale = localeFromPath(path);
  if (locale === "pl") return path;
  const rest = path.slice(locale.length + 1);
  return rest.startsWith("/") ? rest : `/${rest}`;
}
export function localizeHref(href: string, locale: Locale): string {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  const path = stripLocale(href);
  if (/^\/(?:api|panel|_next|dokumenty|gallery)(?:\/|$|[?#])/.test(path) || /\.[a-z\d]+(?:[?#]|$)/i.test(path)) return path;
  return locale === "pl" ? path : `/${locale}${path === "/" ? "" : path}`;
}
export function languageAlternates(path: string) {
  return Object.fromEntries(locales.map((locale) => [locale, localizeHref(path, locale)]));
}
