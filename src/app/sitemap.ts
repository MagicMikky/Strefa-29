import type { MetadataRoute } from "next";
import { localizeHref, locales } from "@/lib/i18n/shared";
import { getSiteUrl } from "@/data/site";

const routes = ["", "/oferta", "/cennik", "/rezerwacja", "/galeria", "/dla-kogo", "/faq", "/kontakt", "/dojazd", "/regulamin", "/polityka-prywatnosci", "/cookies"];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  return routes.flatMap((route) => locales.map((locale) => ({
    url: `${base}${localizeHref(route || "/", locale)}`,
    alternates: { languages: { ...Object.fromEntries(locales.map((language) => [language, `${base}${localizeHref(route || "/", language)}`])) } },
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : route === "/rezerwacja" ? 0.9 : 0.7,
  })));
}
