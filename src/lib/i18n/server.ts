import "server-only";
import { headers } from "next/headers";
import type { Metadata } from "next";
import { localizeHref, translator, type Locale, isLocale, languageAlternates, intlLocales } from "./shared";

export async function getLocale(): Promise<Locale> {
  const locale = (await headers()).get("x-strefa-locale");
  return isLocale(locale) ? locale : "pl";
}

export async function getTranslator() {
  const locale = await getLocale();
  return { locale, t: translator(locale) };
}

export async function localizedMetadata(metadata: Metadata, path: string): Promise<Metadata> {
  const { locale, t } = await getTranslator();
  const title = typeof metadata.title === "string" ? t(metadata.title) : metadata.title;
  const description = metadata.description ? t(metadata.description) : metadata.description;
  return {
    ...metadata, ...(title !== undefined ? { title } : {}), ...(description !== undefined ? { description } : {}),
    alternates: { ...metadata.alternates, canonical: localizeHref(path, locale), languages: { ...languageAlternates(path), "x-default": localizeHref(path, "pl") } },
    ...(metadata.openGraph ? { openGraph: { ...metadata.openGraph, title: typeof metadata.openGraph.title === "string" ? t(metadata.openGraph.title) : metadata.openGraph.title, description: metadata.openGraph.description ? t(metadata.openGraph.description) : undefined, locale: intlLocales[locale].replace("-", "_"), url: localizeHref(path, locale) } } : {}),
    ...(metadata.twitter ? { twitter: { ...metadata.twitter, title: typeof metadata.twitter.title === "string" ? t(metadata.twitter.title) : metadata.twitter.title, description: metadata.twitter.description ? t(metadata.twitter.description) : undefined } } : {}),
  };
}

