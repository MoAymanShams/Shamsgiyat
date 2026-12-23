import type { Metadata } from "next";
import type { StudioLang } from "@/data/i18n";

export const LOCALES: readonly StudioLang[] = ["en", "ar"] as const;
export const DEFAULT_LOCALE: StudioLang = "en";
export const LOCALE_COOKIE = "shams-lang";

export function isLocale(value: string | undefined | null): value is StudioLang {
  return value === "en" || value === "ar";
}

/** Strips a leading /en or /ar segment from a pathname. */
export function stripLocale(pathname: string): string {
  const clean = pathname.startsWith("/") ? pathname : `/${pathname}`;
  for (const locale of LOCALES) {
    if (clean === `/${locale}`) return "/";
    if (clean.startsWith(`/${locale}/`)) {
      return clean.slice(locale.length + 1);
    }
  }
  return clean;
}

/** Prepends /en or /ar to internal app paths while leaving external, hash, mailto, and API links intact. */
export function localizeHref(href: string, lang: StudioLang): string {
  if (!href) return `/${lang}`;
  if (
    href.startsWith("#") ||
    href.startsWith("mailto:") ||
    href.startsWith("tel:") ||
    /^https?:\/\//i.test(href) ||
    href.startsWith("/api/") ||
    href === "/feed.xml" ||
    href === "/sitemap.xml" ||
    href === "/robots.txt" ||
    href === "/manifest.webmanifest"
  ) {
    return href;
  }

  const [pathPart, hashPart] = href.split("#");
  const [purePath, queryPart] = pathPart.split("?");
  const normalized = stripLocale(purePath || "/");
  const localizedPath =
    normalized === "/" ? `/${lang}` : `/${lang}${normalized}`;

  return `${localizedPath}${queryPart ? `?${queryPart}` : ""}${
    hashPart ? `#${hashPart}` : ""
  }`;
}

function getBaseSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : "https://shamsgiyat.vercel.app")
  );
}

/** Builds Next.js metadata `alternates` (canonical + hreflang ar/en/x-default) for a route path. */
export function buildAlternates(
  path: string,
  lang: StudioLang
): Metadata["alternates"] {
  const siteUrl = getBaseSiteUrl();
  const cleanPath = stripLocale(path);
  const suffix = cleanPath === "/" ? "" : cleanPath;

  return {
    canonical: `${siteUrl}/${lang}${suffix}`,
    languages: {
      en: `${siteUrl}/en${suffix}`,
      ar: `${siteUrl}/ar${suffix}`,
      "x-default": `${siteUrl}/${DEFAULT_LOCALE}${suffix}`,
    },
  };
}
