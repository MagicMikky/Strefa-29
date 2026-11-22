"use client";

import { useTranslation } from "@/components/locale-provider";


import type { LinkProps } from "next/link";
import Link from "@/components/localized-link";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { trackEvent, type AnalyticsEventName } from "@/lib/consent";

type TrackedLinkProps = LinkProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
    children: ReactNode;
    eventName: AnalyticsEventName;
    eventProperties?: Record<string, string | number | boolean>;
  };

export function TrackedLink({ children, eventName, eventProperties, onClick, ...props }: TrackedLinkProps) {
  const { t } = useTranslation();
  return (
    <Link
      {...props}
      onClick={(event) => {
        trackEvent(eventName, eventProperties);
        onClick?.(event);
      }}
    >
      {typeof children === "string" ? t(children) : children}
    </Link>
  );
}
