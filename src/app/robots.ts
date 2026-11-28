import { locales, localizeHref } from "@/lib/i18n/config";
import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/data/site";
import { isSearchIndexingAllowed } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  if (!isSearchIndexingAllowed()) {
    return {
      rules: { userAgent: "*", disallow: "/" },
    };
  }

  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/panel", ...locales.map((locale) => localizeHref("/konto", locale))] },
    sitemap: `${getSiteUrl()}/sitemap.xml`,
  };
}
