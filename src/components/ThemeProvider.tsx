"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useSyncExternalStore,
} from "react";
import { announce } from "@/lib/announce";

export type StudioTheme = "daylight" | "dusk";

interface ThemeContextValue {
  theme: StudioTheme;
  toggleTheme: (origin?: { x: number; y: number }) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "daylight",
  toggleTheme: () => {},
});

const THEME_EVENT = "shams:theme-change";

function subscribeTheme(callback: () => void) {
  window.addEventListener(THEME_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(THEME_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function getClientTheme(): StudioTheme {
  const stored = window.localStorage.getItem("shams-theme");
  if (stored === "dusk" || stored === "daylight") return stored;
  return document.documentElement.getAttribute("data-theme") === "dusk"
    ? "dusk"
    : "daylight";
}

export function useStudioTheme() {
  return useContext(ThemeContext);
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore<StudioTheme>(
    subscribeTheme,
    getClientTheme,
    () => "daylight"
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  // Follow the OS light/dark setting live until the user picks a theme manually.
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if (window.localStorage.getItem("shams-theme")) return;
      document.documentElement.setAttribute(
        "data-theme",
        media.matches ? "dusk" : "daylight"
      );
      window.dispatchEvent(new Event(THEME_EVENT));
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const toggleTheme = useCallback(
    (origin?: { x: number; y: number }) => {
      const next: StudioTheme =
        getClientTheme() === "daylight" ? "dusk" : "daylight";

      const applyTheme = () => {
        document.documentElement.setAttribute("data-theme", next);
        window.localStorage.setItem("shams-theme", next);
        window.dispatchEvent(new Event(THEME_EVENT));
        const isAr = document.documentElement.lang === "ar";
        announce(
          isAr
            ? next === "dusk"
              ? "تم تفعيل وضع الغسق"
              : "تم تفعيل وضع الضحى"
            : next === "dusk"
              ? "Switched to Dusk theme"
              : "Switched to Daylight theme"
        );
      };

      const docWithTransition = document as Document & {
        startViewTransition?: (cb: () => void) => {
          ready: Promise<void>;
        };
      };

      const prefersReducedMotion =
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        document.documentElement.getAttribute("data-perf") === "minimal";

      if (!docWithTransition.startViewTransition || prefersReducedMotion) {
        applyTheme();
        return;
      }

      if (origin) {
        document.documentElement.style.setProperty(
          "--theme-origin-x",
          `${origin.x}px`
        );
        document.documentElement.style.setProperty(
          "--theme-origin-y",
          `${origin.y}px`
        );
      }

      docWithTransition.startViewTransition(applyTheme);
    },
    []
  );

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
