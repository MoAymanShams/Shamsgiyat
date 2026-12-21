"use client";

import { useEffect, useRef } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { usePerformance } from "@/components/PerformanceProvider";
import { FREQUENCY_CHAPTERS } from "./shamsRadioContent";

interface FrequencyRailProps {
  activeId: string;
  scrollProgress: number;
  isDark: boolean;
}

export function FrequencyRail({
  activeId,
  scrollProgress,
  isDark,
}: FrequencyRailProps) {
  const { lang } = useLanguage();
  const { mode } = usePerformance();
  const isAr = lang === "ar";
  const railRef = useRef<HTMLElement>(null);

  // Clamp fixed vertical rail cleanly above the Footer (#releases)
  useEffect(() => {
    const clampRail = () => {
      const rail = railRef.current;
      const footer = document.getElementById("releases");
      if (!rail || !footer) return;
      const footerTop = footer.getBoundingClientRect().top;
      const railH = rail.offsetHeight;
      const centeredTop = (window.innerHeight - railH) / 2;
      const maxTop = footerTop - railH - 20;
      const topPx = Math.min(centeredTop, maxTop);
      rail.style.top = `${topPx}px`;
      rail.style.opacity = topPx + railH < 72 ? "0" : "1";
      rail.style.pointerEvents = topPx + railH < 72 ? "none" : "auto";
    };

    clampRail();
    window.addEventListener("scroll", clampRail, { passive: true });
    window.addEventListener("resize", clampRail);
    return () => {
      window.removeEventListener("scroll", clampRail);
      window.removeEventListener("resize", clampRail);
    };
  }, []);

  const isMinimal = mode === "minimal";
  const isFull = mode === "full";

  const handleJump = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    if (isMinimal) {
      target.scrollIntoView({ behavior: "auto", block: "start" });
    } else if (window.__shamsLenis) {
      window.__shamsLenis.scrollTo(target, { offset: -72 });
    } else {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <nav
      ref={railRef}
      aria-label={isAr ? "مسطرة ترددات الفصول" : "Chapter frequency ruler"}
      className={`hidden xl:flex fixed end-4 z-30 flex-col gap-1.5 px-2.5 py-3.5 border ${
        isFull ? "backdrop-blur-md" : ""
      }`}
      style={{
        top: "50%",
        backgroundColor: isDark
          ? "rgba(9, 11, 15, 0.9)"
          : "rgba(237, 233, 223, 0.94)",
        borderColor: "var(--app-border)",
      }}
    >
      {/* Continuous sliding needle track ONLY in full mode */}
      {isFull && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-3 start-0 w-[2px]"
          style={{ backgroundColor: "var(--app-border)" }}
        >
          <div
            className="w-full origin-top"
            style={{
              height: "100%",
              backgroundColor: "var(--app-accent)",
              transform: `scaleY(${Math.max(0.04, Math.min(1, scrollProgress))})`,
            }}
          />
        </div>
      )}

      {FREQUENCY_CHAPTERS.map((ch) => {
        const active = activeId === ch.id;
        return (
          <a
            key={ch.id}
            href={`#${ch.id}`}
            onClick={(e) => handleJump(e, ch.id)}
            aria-current={active ? "location" : undefined}
            className={`group flex items-center justify-between gap-2.5 px-2 py-1 text-[10px] font-mono outline-none focus-visible:ring-2 focus-visible:ring-[var(--app-accent)] ${
              isMinimal ? "" : "transition-colors"
            }`}
            style={{
              color: active ? "var(--app-accent)" : "var(--app-muted)",
              backgroundColor: active
                ? isDark
                  ? "rgba(255,90,31,0.12)"
                  : "rgba(184,50,9,0.1)"
                : "transparent",
            }}
          >
            <span dir="ltr" className="tabular-nums font-bold">
              {ch.freq}
            </span>
            <span
              className={`font-sans text-[11px] ${
                active ? "font-bold opacity-100" : "opacity-75 group-hover:opacity-100"
              }`}
              style={{ color: active ? "var(--app-ink)" : "var(--app-muted)" }}
            >
              {isAr ? ch.labelAr : ch.labelEn}
            </span>
          </a>
        );
      })}
    </nav>
  );
}
