"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ArrowDownRight, Globe2, Sparkles } from "lucide-react";
import { MagneticButton } from "@/components/MagneticButton";
import { useLanguage } from "@/components/LanguageProvider";
import { usePerformance } from "@/components/PerformanceProvider";

const SunsetHeroCanvas = dynamic(
  () =>
    import("@/components/three/SunsetHeroCanvas").then(
      (m) => m.SunsetHeroCanvas
    ),
  { ssr: false }
);

export function HeroSection() {
  const { mode: perfMode } = usePerformance();
  const showScene = perfMode === "full" || perfMode === "balanced";
  const [mountScene, setMountScene] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const { t } = useLanguage();

  useEffect(() => {
    if (!showScene) return;
    let cancelled = false;
    const enable = () => {
      if (!cancelled) setMountScene(true);
    };
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(enable, { timeout: 600 });
      return () => {
        cancelled = true;
        window.cancelIdleCallback(id);
      };
    }
    const timer = globalThis.setTimeout(enable, 120);
    return () => {
      cancelled = true;
      globalThis.clearTimeout(timer);
    };
  }, [showScene]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(".hero-lcp-title", { y: 16, duration: 0.75, ease: "power3.out", clearProps: "transform" });
      gsap.from(".hero-stagger", {
        y: 36,
        opacity: 0,
        duration: 1.05,
        stagger: 0.11,
        ease: "power3.out",
        clearProps: "transform",
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={heroRef}
      className="relative min-h-screen flex flex-col justify-between overflow-hidden pt-28 pb-10 border-b border-hairline"
    >
      {/* Pure Editorial Sunset + 3D Layered Sand Dunes */}
      {showScene && mountScene ? (
        <SunsetHeroCanvas />
      ) : (
        <div aria-hidden="true" className="perf-static-scene absolute inset-0 z-0 pointer-events-none" />
      )}

      {/* Top Editorial Eyebrow */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 sm:px-10 pt-6">
        <div className="hero-stagger inline-flex items-center gap-2.5 rounded-full border border-hairline bg-page/75 backdrop-blur-sm px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-2">
          <Globe2 className="h-3.5 w-3.5 text-terracotta" />
          <span>{t.hero.eyebrow}</span>
        </div>
      </div>

      {/* Main Editorial Headline */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 sm:px-10 my-auto py-12">
        <div className="max-w-3xl">
          <p className="hero-stagger font-mono text-xs uppercase tracking-[0.2em] text-ink-2/85 mb-4">
            {t.hero.vol}
          </p>
          <h1 className="hero-lcp-title font-serif text-5xl sm:text-7xl lg:text-[5.5rem] font-medium leading-[1.02] tracking-tight text-ink">
            {t.hero.titleStart}
            <span className="italic font-normal text-terracotta">
              {t.hero.titleAccent}
            </span>
          </h1>
          <p className="hero-stagger mt-7 max-w-xl text-base sm:text-lg leading-relaxed text-ink-2 bg-page/65 backdrop-blur-[2px] rounded-xl p-1 sm:bg-transparent sm:backdrop-blur-none sm:p-0">
            {t.hero.subtitle}
          </p>

          <div className="hero-stagger mt-9 flex flex-wrap items-center gap-4">
            <MagneticButton>
              <a
                href="#apps"
                className="group inline-flex items-center gap-3 rounded-full bg-[var(--btn-primary-bg)] px-7 py-3.5 font-mono text-xs uppercase tracking-[0.14em] text-[var(--btn-primary-fg)] transition-all duration-300 hover:bg-[var(--btn-primary-hover)]"
              >
                <span>{t.hero.ctaPrimary}</span>
                <ArrowDownRight className="h-4 w-4 rtl:rotate-90 transition-transform duration-300 ltr:group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 group-hover:translate-y-0.5" />
              </a>
            </MagneticButton>
            <MagneticButton>
              <a
                href="#craft"
                className="inline-flex items-center gap-2 rounded-full border border-hairline bg-page/80 backdrop-blur-sm px-6 py-3.5 font-mono text-xs uppercase tracking-[0.14em] text-ink transition-all duration-300 hover:border-terracotta"
              >
                <Sparkles className="h-3.5 w-3.5 text-terracotta" />
                <span>{t.hero.ctaSecondary}</span>
              </a>
            </MagneticButton>
          </div>
        </div>
      </div>

      {/* Bottom Editorial Spec Bar (transparent over dark foreground dune, high-contrast cream ink) */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 sm:px-10">
        <div className="hero-spec-bar hero-stagger grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-[#FAF0DC]/25 pt-5">
          <div>
            <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#F4C7A1]">
              {t.hero.statCatalogLabel}
            </span>
            <span className="font-serif text-lg font-semibold text-[#FAF0DC]">
              {t.hero.statCatalogVal}
            </span>
          </div>
          <div>
            <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#F4C7A1]">
              {t.hero.statPlatformsLabel}
            </span>
            <span className="font-serif text-lg font-semibold text-[#FAF0DC]">
              {t.hero.statPlatformsVal}
            </span>
          </div>
          <div>
            <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#F4C7A1]">
              {t.hero.statPhilosophyLabel}
            </span>
            <span className="font-serif text-lg font-semibold text-[#FAF0DC]">
              {t.hero.statPhilosophyVal}
            </span>
          </div>
          <div className="flex items-end justify-start sm:justify-end">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#F4C7A1]">
              {t.hero.scrollHint}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
