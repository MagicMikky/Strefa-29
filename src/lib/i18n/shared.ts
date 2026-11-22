import { marketingEnglish } from "./marketing.en";
import { uiEnglish } from "./ui.en";
import { bookingEnglish } from "./booking.en";

export type Locale = "pl" | "en";
const english: Record<string, string> = { ...marketingEnglish, ...uiEnglish, ...bookingEnglish };

export function translator(locale: Locale) {
  return (text: string): string => {
    if (locale === "pl") return text;
    const translated = english[text.replace(/\s+/g, " ").trim()];
    return translated === undefined ? text : ( /^\s/.test(text) ? " " : "") + translated + (/\s$/.test(text) ? " " : "");
  };
}

export function stripLocale(path: string): string {
  return path === "/en" ? "/" : path.startsWith("/en/") ? path.slice(3) : path;
}

export function localizeHref(href: string, locale: Locale): string {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  const path = stripLocale(href);
  if (/^\/(?:api|panel|_next|dokumenty|gallery)(?:\/|$|[?#])/.test(path) || /\.[a-z\d]+(?:[?#]|$)/i.test(path)) return path;
  return locale === "en" ? `/en${path === "/" ? "" : path}` : path;
}
