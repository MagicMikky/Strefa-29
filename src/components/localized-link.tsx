"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { useTranslation } from "./locale-provider";
import { localizeHref } from "@/lib/i18n/shared";

export default function LocalizedLink({ href, ...props }: ComponentProps<typeof Link>) {
  const { locale } = useTranslation();
  const localized = typeof href === "string" ? localizeHref(href, locale) : { ...href, pathname: href.pathname ? localizeHref(href.pathname, locale) : href.pathname };
  return <Link {...props} href={localized} />;
}
