import { NextResponse, type NextRequest } from "next/server";

const LOCALES = ["en", "ar"] as const;
type Locale = (typeof LOCALES)[number];
const DEFAULT_LOCALE: Locale = "en";
const LOCALE_COOKIE = "shams-lang";

function isLocale(value: string | undefined): value is Locale {
  return value === "en" || value === "ar";
}

function detectPreferredLocale(request: NextRequest): Locale {
  const cookieLocale = request.cookies.get(LOCALE_COOKIE)?.value;
  if (isLocale(cookieLocale)) return cookieLocale;

  const acceptLang = request.headers.get("accept-language") || "";
  const first = acceptLang.toLowerCase();
  if (first.startsWith("ar") || /(?:,|;|\s)ar(?:[-,;]|$)/.test(first)) {
    // Only prefer Arabic if it appears before English
    const arIdx = first.search(/\bar(?:[-,;]|$)/);
    const enIdx = first.search(/\ben(?:[-,;]|$)/);
    if (arIdx !== -1 && (enIdx === -1 || arIdx < enIdx)) {
      return "ar";
    }
  }

  return DEFAULT_LOCALE;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const hasLocale = LOCALES.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`)
  );
  if (hasLocale) {
    return NextResponse.next();
  }

  const locale = detectPreferredLocale(request);
  const url = request.nextUrl.clone();
  url.pathname = pathname === "/" ? `/${locale}` : `/${locale}${pathname}`;
  return NextResponse.redirect(url, 307);
}

export const config = {
  matcher: [
    // Skip API routes, Keystatic CMS admin, Next internals, metadata files, service worker, and any static asset with an extension.
    "/((?!api|keystatic|_next/static|_next/image|favicon\\.ico|icon\\.svg|robots\\.txt|sitemap\\.xml|feed\\.xml|manifest\\.webmanifest|sw\\.js|icons/|.*\\.[^/]+$).*)",
  ],
};
