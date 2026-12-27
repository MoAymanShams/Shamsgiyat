"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { useStudioTheme } from "@/components/ThemeProvider";
import { FloatingToast } from "@/components/FloatingToast";

const ECLIPSE_FAVICON =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Ccircle cx='16' cy='16' r='13' fill='%23DC6B41'/%3E%3Ccircle cx='18' cy='15' r='11' fill='%23110604'/%3E%3C/svg%3E";

/**
 * Unified, zero-cost solar Easter egg host:
 * - shams:eclipse         -> 60fps Horizon Slit Eclipse + brief tab icon eclipse
 * - shams:partial-eclipse -> Tab Favicon Eclipse + title shift only
 * - shams:dusk-pulse      -> Temporary Daylight <-> Dusk flip pulse
 * - shams:solar-storm     -> Warm spark sweeping along top edge
 * - selectionchange       -> Whisper-quiet "صُنع في مصر · 100%" watermark on large selection
 * - dblclick on الشمس/Shams -> Subtle Hidden Ink floating toast
 */
export function SolarEclipseOverlay() {
  const { lang } = useLanguage();
  const { toggleTheme } = useStudioTheme();
  const toggleThemeRef = useRef(toggleTheme);
  useEffect(() => {
    toggleThemeRef.current = toggleTheme;
  }, [toggleTheme]);
  const isAr = lang === "ar";
  const [eclipseActive, setEclipseActive] = useState(false);
  const [stormActive, setStormActive] = useState(false);
  const [showWatermark, setShowWatermark] = useState(false);
  const [hiddenInkOpen, setHiddenInkOpen] = useState(false);

  useEffect(() => {
    let eclipseTimer: number | null = null;
    let partialTimer: number | null = null;
    let duskTimer: number | null = null;
    let stormTimer: number | null = null;
    let inkTimer: number | null = null;
    let prevTitle = "";
    let savedIcons: Array<{ el: HTMLLinkElement; href: string }> = [];

    const restoreTab = () => {
      if (prevTitle) {
        document.title = prevTitle;
        prevTitle = "";
      }
      if (savedIcons.length > 0) {
        for (const item of savedIcons) {
          item.el.setAttribute("href", item.href);
        }
        savedIcons = [];
      }
    };

    const runTabEclipse = (durationMs: number) => {
      if (!prevTitle && document.title !== "ظلّ عابر…" && document.title !== "A brief shadow…") {
        prevTitle = document.title;
      }
      document.title = isAr ? "ظلّ عابر…" : "A brief shadow…";

      if (savedIcons.length === 0) {
        const links = Array.from(
          document.querySelectorAll<HTMLLinkElement>("link[rel~='icon']")
        );
        savedIcons = links.map((el) => ({
          el,
          href: el.getAttribute("href") || "/icon.svg",
        }));
      }
      for (const item of savedIcons) {
        item.el.setAttribute("href", ECLIPSE_FAVICON);
      }

      if (partialTimer !== null) window.clearTimeout(partialTimer);
      partialTimer = window.setTimeout(() => {
        restoreTab();
        partialTimer = null;
      }, durationMs);
    };

    const onEclipse = () => {
      setEclipseActive(true);
      runTabEclipse(4250);
      if (eclipseTimer !== null) window.clearTimeout(eclipseTimer);
      eclipseTimer = window.setTimeout(() => {
        setEclipseActive(false);
        eclipseTimer = null;
      }, 4250);
    };

    const onPartialEclipse = () => {
      runTabEclipse(3200);
    };

    const onDuskPulse = () => {
      toggleThemeRef.current();
      if (duskTimer !== null) window.clearTimeout(duskTimer);
      duskTimer = window.setTimeout(() => {
        toggleThemeRef.current();
        duskTimer = null;
      }, 1850);
    };

    const onSolarStorm = () => {
      setStormActive(true);
      if (stormTimer !== null) window.clearTimeout(stormTimer);
      stormTimer = window.setTimeout(() => {
        setStormActive(false);
        stormTimer = null;
      }, 1150);
    };

    const onSelectionChange = () => {
      const text = window.getSelection()?.toString() ?? "";
      setShowWatermark(text.length > 80);
    };

    const onDblClick = () => {
      const word = (window.getSelection()?.toString() ?? "").trim().toLowerCase();
      if (word.includes("الشمس") || word.includes("shams")) {
        setHiddenInkOpen(true);
        if (inkTimer !== null) window.clearTimeout(inkTimer);
        inkTimer = window.setTimeout(() => {
          setHiddenInkOpen(false);
          inkTimer = null;
        }, 2200);
      }
    };

    window.addEventListener("shams:eclipse", onEclipse);
    window.addEventListener("shams:partial-eclipse", onPartialEclipse);
    window.addEventListener("shams:dusk-pulse", onDuskPulse);
    window.addEventListener("shams:solar-storm", onSolarStorm);
    document.addEventListener("selectionchange", onSelectionChange);
    document.addEventListener("dblclick", onDblClick);

    return () => {
      window.removeEventListener("shams:eclipse", onEclipse);
      window.removeEventListener("shams:partial-eclipse", onPartialEclipse);
      window.removeEventListener("shams:dusk-pulse", onDuskPulse);
      window.removeEventListener("shams:solar-storm", onSolarStorm);
      document.removeEventListener("selectionchange", onSelectionChange);
      document.removeEventListener("dblclick", onDblClick);
      if (eclipseTimer !== null) window.clearTimeout(eclipseTimer);
      if (partialTimer !== null) window.clearTimeout(partialTimer);
      if (duskTimer !== null) window.clearTimeout(duskTimer);
      if (stormTimer !== null) window.clearTimeout(stormTimer);
      if (inkTimer !== null) window.clearTimeout(inkTimer);
      restoreTab();
    };
  }, [isAr]);

  return (
    <>
      {eclipseActive && (
        <div
          role="status"
          aria-live="polite"
          onClick={() => setEclipseActive(false)}
          className="fixed inset-0 z-[120] overflow-hidden cursor-pointer flex items-center justify-center"
        >
          <div
            aria-hidden="true"
            className="eclipse-dim-anim absolute inset-0 bg-[#110604]"
          />
          {/* Slower glowing Sun disc gliding in, pausing at center, then drifting away */}
          <div
            aria-hidden="true"
            className="eclipse-sun-anim absolute flex items-center justify-center"
          >
            <div className="h-[34vw] w-[34vw] min-h-[220px] min-w-[220px] max-h-[420px] max-w-[420px] rounded-full bg-gradient-to-br from-[#FFF9EE] via-[#F4C7A1] to-[#DC6B41] shadow-[0_0_90px_22px_rgba(244,199,161,0.45),0_0_150px_42px_rgba(220,107,65,0.28)]" />
          </div>
          {/* Faster dark Moon disc catching the Sun at center then pulling ahead */}
          <div
            aria-hidden="true"
            className="eclipse-sweep-anim relative flex items-center justify-center"
          >
            <div className="h-[34vw] w-[34vw] min-h-[220px] min-w-[220px] max-h-[420px] max-w-[420px] rounded-full bg-[#0d0503] ring-1 ring-[#F4C7A1]/50" />
          </div>
          <p className="eclipse-caption-anim pointer-events-none absolute bottom-10 inset-x-0 text-center font-serif text-base sm:text-lg text-[#FAF0DC]/90 px-6">
            {isAr
              ? "ظلّ عابر… لكن الشمس لا تغيب."
              : "A brief shadow… the sun always returns."}
          </p>
        </div>
      )}

      {stormActive && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-[115] h-[3px] overflow-hidden"
        >
          <div
            className="eclipse-moon-anim h-full w-48"
            style={{
              background:
                "linear-gradient(90deg, transparent, #DC6B41, #FAF0DC, #DC6B41, transparent)",
            }}
          />
        </div>
      )}

      {showWatermark && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed bottom-4 end-5 z-[80] font-mono text-[10px] tracking-[0.18em] text-terracotta/55 select-none transition-opacity duration-300"
        >
          {isAr ? "صُنع في مصر · 100%" : "Made in Egypt · 100%"}
        </div>
      )}

      <FloatingToast open={hiddenInkOpen}>
        <span className="text-terracotta" aria-hidden="true">✦</span>
        <span>
          {isAr
            ? "الشمس للبرمجيات — صُنع بإتقان في مصر 100%."
            : "Shamsgiyat — Crafted independently in Egypt."}
        </span>
      </FloatingToast>
    </>
  );
}
