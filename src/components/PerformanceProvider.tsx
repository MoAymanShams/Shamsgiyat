"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useSyncExternalStore,
} from "react";

export type PerfMode = "full" | "balanced" | "minimal";
type PerfSnapshot = PerfMode | "pending";

export const PERF_MODES: PerfMode[] = ["full", "balanced", "minimal"];

export const PERF_LABELS: Record<
  PerfMode | "auto",
  { en: string; ar: string; hintEn: string; hintAr: string }
> = {
  full: {
    en: "Full",
    ar: "كامل",
    hintEn: "3D scenes, smooth scroll & custom cursor",
    hintAr: "مشاهد ثلاثية الأبعاد وتمرير سلس ومؤشر مخصص",
  },
  balanced: {
    en: "Balanced",
    ar: "مقتصد",
    hintEn: "Lighter 3D, native scrolling",
    hintAr: "رسومات أخف وتمرير طبيعي",
  },
  minimal: {
    en: "Minimal",
    ar: "بدون رسومات",
    hintEn: "No 3D or animations — fastest & saves data",
    hintAr: "بدون رسومات أو حركة — الأسرع والأوفر للباقة",
  },
  auto: {
    en: "Auto",
    ar: "تلقائي",
    hintEn: "Adapts to your device & connection",
    hintAr: "يتكيف مع جهازك واتصالك",
  },
};

interface PerformanceContextValue {
  /** Resolved mode. While hydrating it is "pending" (treat as "no heavy work yet"). */
  mode: PerfSnapshot;
  /** True when the mode was auto-detected (no manual user choice stored). */
  isAuto: boolean;
  setMode: (mode: PerfMode) => void;
  resetToAuto: () => void;
}

const PERF_KEY = "shams-perf";
const PERF_EVENT = "shams:perf-change";

const PerformanceContext = createContext<PerformanceContextValue>({
  mode: "pending",
  isAuto: true,
  setMode: () => {},
  resetToAuto: () => {},
});

function isPerfMode(v: unknown): v is PerfMode {
  return v === "full" || v === "balanced" || v === "minimal";
}

type NavigatorWithHints = Navigator & {
  connection?: { saveData?: boolean; effectiveType?: string };
  deviceMemory?: number;
  getBattery?: () => Promise<{ level: number; charging: boolean }>;
};

/** Mirrors the inline detection script in layout.tsx (kept in sync). */
export function detectPerfMode(): PerfMode {
  const nav = navigator as NavigatorWithHints;
  const mm = (q: string) => window.matchMedia(q).matches;
  const conn = nav.connection ?? {};
  const et = conn.effectiveType ?? "";
  const mem = nav.deviceMemory ?? 8;
  const cores = nav.hardwareConcurrency ?? 8;

  if (
    mm("(prefers-reduced-motion: reduce)") ||
    conn.saveData ||
    et === "slow-2g" ||
    et === "2g"
  ) {
    return "minimal";
  }
  if (mem <= 4 || cores <= 4 || et === "3g" || mm("(pointer: coarse)")) {
    return "balanced";
  }
  return "full";
}

function subscribePerf(callback: () => void) {
  window.addEventListener(PERF_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(PERF_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function getClientPerf(): PerfSnapshot {
  const stored = window.localStorage.getItem(PERF_KEY);
  if (isPerfMode(stored)) return stored;
  const attr = document.documentElement.getAttribute("data-perf");
  return isPerfMode(attr) ? attr : detectPerfMode();
}

function getClientIsAuto(): boolean {
  return !isPerfMode(window.localStorage.getItem(PERF_KEY));
}

function applyPerfAttr(mode: PerfMode, auto: boolean) {
  const root = document.documentElement;
  root.setAttribute("data-perf", mode);
  if (auto) root.setAttribute("data-perf-auto", "1");
  else root.removeAttribute("data-perf-auto");
}

/** Non-hook helper for imperative code (WebGL setup, GSAP timelines). */
export function getPerfModeNow(): PerfMode {
  if (typeof document === "undefined") return "full";
  const attr = document.documentElement.getAttribute("data-perf");
  return isPerfMode(attr) ? attr : "full";
}

/** Pixel-ratio cap for WebGL renderers based on the current mode. */
export function getPerfPixelRatio(max = 2): number {
  const dpr = typeof window === "undefined" ? 1 : window.devicePixelRatio || 1;
  return Math.min(dpr, getPerfModeNow() === "full" ? max : 1);
}

export function usePerformance() {
  return useContext(PerformanceContext);
}

export function PerformanceProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const mode = useSyncExternalStore<PerfSnapshot>(
    subscribePerf,
    getClientPerf,
    () => "pending"
  );
  const isAuto = useSyncExternalStore<boolean>(
    subscribePerf,
    getClientIsAuto,
    () => true
  );

  useEffect(() => {
    if (mode !== "pending") applyPerfAttr(mode, isAuto);
  }, [mode, isAuto]);

  // Battery saver: when auto-detected as "full" and battery is low & unplugged,
  // step down to "balanced" (never overrides a manual choice).
  useEffect(() => {
    const nav = navigator as NavigatorWithHints;
    if (!nav.getBattery) return;
    let cancelled = false;
    nav
      .getBattery()
      .then((battery) => {
        if (cancelled || !getClientIsAuto()) return;
        if (battery.level <= 0.2 && !battery.charging && getClientPerf() === "full") {
          applyPerfAttr("balanced", true);
          window.dispatchEvent(new Event(PERF_EVENT));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const setMode = useCallback((next: PerfMode) => {
    window.localStorage.setItem(PERF_KEY, next);
    applyPerfAttr(next, false);
    window.dispatchEvent(new Event(PERF_EVENT));
  }, []);

  const resetToAuto = useCallback(() => {
    window.localStorage.removeItem(PERF_KEY);
    applyPerfAttr(detectPerfMode(), true);
    window.dispatchEvent(new Event(PERF_EVENT));
  }, []);

  return (
    <PerformanceContext.Provider value={{ mode, isAuto, setMode, resetToAuto }}>
      {children}
    </PerformanceContext.Provider>
  );
}
