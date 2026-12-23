"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useSyncExternalStore,
} from "react";
import { DICTIONARY, type StudioLang } from "@/data/i18n";
import { announce } from "@/lib/announce";

interface LanguageContextValue {
  lang: StudioLang;
  dir: "ltr" | "rtl";
  t: (typeof DICTIONARY)[StudioLang];
  toggleLang: () => void;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  dir: "ltr",
  t: DICTIONARY.en,
  toggleLang: () => {},
});

const LANG_EVENT = "shams:lang-change";

function subscribeLang(callback: () => void) {
  window.addEventListener(LANG_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(LANG_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function getClientLang(): StudioLang {
  const stored = window.localStorage.getItem("shams-lang");
  if (stored === "ar" || stored === "en") return stored;
  return document.documentElement.lang === "ar" ? "ar" : "en";
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const lang = useSyncExternalStore<StudioLang>(
    subscribeLang,
    getClientLang,
    () => "en"
  );

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  const toggleLang = useCallback(() => {
    const next: StudioLang = getClientLang() === "en" ? "ar" : "en";
    document.documentElement.lang = next;
    document.documentElement.dir = next === "ar" ? "rtl" : "ltr";
    window.localStorage.setItem("shams-lang", next);
    window.dispatchEvent(new Event(LANG_EVENT));
    announce(next === "ar" ? "تم التبديل إلى العربية" : "Switched to English");
  }, []);

  return (
    <LanguageContext.Provider
      value={{
        lang,
        dir: lang === "ar" ? "rtl" : "ltr",
        t: DICTIONARY[lang],
        toggleLang,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}
