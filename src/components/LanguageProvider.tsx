"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
} from "react";
import { usePathname } from "next/navigation";
import { DICTIONARY, type StudioLang } from "@/data/i18n";
import { announce } from "@/lib/announce";
import {
  isLocale,
  LOCALE_COOKIE,
  localizeHref,
} from "@/lib/i18n-routing";

interface LanguageContextValue {
  lang: StudioLang;
  dir: "ltr" | "rtl";
  t: (typeof DICTIONARY)[StudioLang];
  toggleLang: () => void;
  localizePath: (href: string) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  dir: "ltr",
  t: DICTIONARY.en,
  toggleLang: () => {},
  localizePath: (href) => href,
});

export function useLanguage() {
  return useContext(LanguageContext);
}

export function LanguageProvider({
  initialLang = "en",
  children,
}: {
  initialLang?: StudioLang;
  children: React.ReactNode;
}) {
  const pathname = usePathname() || `/${initialLang}`;

  const urlSegment = pathname.split("/")[1];
  const lang: StudioLang = isLocale(urlSegment) ? urlSegment : initialLang;
  const dir: "ltr" | "rtl" = lang === "ar" ? "rtl" : "ltr";

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  const toggleLang = useCallback(() => {
    const next: StudioLang = lang === "en" ? "ar" : "en";
    try {
      document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
      window.localStorage.setItem(LOCALE_COOKIE, next);
    } catch {
      // ignore storage errors
    }
    const targetPath = localizeHref(pathname, next);
    const search = typeof window !== "undefined" ? window.location.search : "";
    const hash = typeof window !== "undefined" ? window.location.hash : "";
    announce(next === "ar" ? "تم التبديل إلى العربية" : "Switched to English");
    window.location.assign(`${targetPath}${search}${hash}`);
  }, [lang, pathname]);

  const localizePath = useCallback(
    (href: string) => localizeHref(href, lang),
    [lang]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      dir,
      t: DICTIONARY[lang],
      toggleLang,
      localizePath,
    }),
    [lang, dir, toggleLang, localizePath]
  );

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}
