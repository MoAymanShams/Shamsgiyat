"use client";

import NextLink from "next/link";
import type { ComponentProps } from "react";
import { useLanguage } from "@/components/LanguageProvider";

/** Drop-in replacement for next/link that automatically prefixes /en or /ar on internal paths. */
export function LocalizedLink({
  href,
  ...props
}: ComponentProps<typeof NextLink>) {
  const { localizePath } = useLanguage();
  const nextHref =
    typeof href === "string"
      ? localizePath(href)
      : href && typeof href.pathname === "string"
        ? { ...href, pathname: localizePath(href.pathname) }
        : href;

  return <NextLink href={nextHref} {...props} />;
}
