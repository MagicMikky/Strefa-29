import type { MetadataRoute } from "next";
import { localizeHref } from "@/lib/i18n/shared";
import { getSiteUrl } from "@/data/site";

const routes = ["", "/oferta", "/cennik", "/rezerwacja", "/galeria", "/dla-kogo", "/faq", "/kontakt", "/dojazd", "/regulamin", "/polityka-prywatnosci", "/cookies"];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  return routes.flatMap((route) => (["pl", "en"] as const).map((locale) => ({
    url: `${base}${localizeHref(route || "/", locale)}`,
    alternates: { languages: { pl: `${base}${localizeHref(route || "/", "pl")}`, en: `${base}${localizeHref(route || "/", "en")}` } },
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : route === "/rezerwacja" ? 0.9 : 0.7,
  })));
}
