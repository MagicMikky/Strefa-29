import { createTranslator, interpolate } from "./runtime";
import { marketingEnglish } from "./marketing.en";
import { uiEnglish } from "./ui.en";
import { bookingEnglish } from "./booking.en";

import type { Locale } from "./config";
export { locales, localeNames, intlLocales, isLocale, localeFromPath, stripLocale, localizeHref, languageAlternates, type Locale } from "./config";
import { german } from "./de";
import { french } from "./fr";
import { italian } from "./it";
import { norwegian } from "./nb";
const english: Record<string, string> = { ...marketingEnglish, ...uiEnglish, ...bookingEnglish };

export const dictionaries: Record<Exclude<Locale, "pl">, Record<string, string>> = { en: english, de: german, fr: french, it: italian, nb: norwegian };

export function translator(locale: Locale) {
  return createTranslator(locale === "pl" ? {} : dictionaries[locale]);
}

export function formatMessage(locale: Locale, key: string, values: Record<string, string | number>): string {
  return interpolate(translator(locale)(key), values);
}
