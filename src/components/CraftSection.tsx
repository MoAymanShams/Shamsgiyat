"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { LocalizedLink as Link } from "@/components/LocalizedLink";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Cpu, Layers, RotateCcw, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { usePerformance } from "@/components/PerformanceProvider";

const SolarArtifactCanvas = dynamic(
  () =>
    import("@/components/three/SolarArtifactCanvas").then(
      (m) => m.SolarArtifactCanvas
    ),
  { ssr: false }
);

gsap.registerPlugin(ScrollTrigger);

const ICONS = [Cpu, Layers, ShieldCheck];

export function CraftSection() {
  const { mode: perfMode } = usePerformance();
  const showScene = perfMode === "full" || perfMode === "balanced";
  const [resetCount, setResetCount] = useState(0);
  const [nearViewport, setNearViewport] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const { lang, t } = useLanguage();
  const isAr = lang === "ar";

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || nearViewport) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: "320px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [nearViewport]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(".craft-astrolabe-reveal", {
        y: 42,
        scale: 0.96,
        duration: 0.9,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 85%",
          once: true,
        },
      });

      gsap.from(".craft-copy-reveal", {
        y: 28,
        duration: 0.8,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 82%",
          once: true,
        },
      });

      gsap.from(".craft-pillar-reveal", {
        y: 28,
        duration: 0.75,
        stagger: 0.14,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".craft-pillars-list",
          start: "top 88%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const studioMetrics = isAr
    ? [
        { val: "04", label: "تطبيقات متاحة (أندرويد · ويندوز)" },
        { val: "100%", label: "تخزين محلي بدون أي تتبع" },
        { val: "60 إطاراً/ث", label: "أداء رسومي مسرّع بالعتاد" },
        { val: "مصرية 100%", label: "استوديو مستقل · غير تابع لأي جهة خارجية" },
      ]
    : [
        { val: "04", label: "Flagship Apps (Android · Windows)" },
        { val: "100%", label: "Local-First & Zero Telemetry" },
        { val: "60fps", label: "Hardware-Accelerated Craft" },
        { val: "100% Egyptian", label: "Independent studio · Locally owned" },
      ];

  return (
    <section
      id="craft"
      ref={sectionRef}
      className="relative py-28 sm:py-40 border-b border-hairline bg-elevated/45 transition-colors duration-500"
    >
      <div className="mx-auto max-w-7xl px-6 sm:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left: Larger Interactive 3D Solar Astrolabe */}
          <div className="lg:col-span-5 relative craft-astrolabe-reveal">
            <div className="relative rounded-2xl border border-hairline bg-page p-6 sm:p-7 shadow-[0_24px_60px_-24px_rgba(110,46,29,0.22)]">
              <div className="flex items-center justify-between border-b border-hairline pb-3 mb-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-3">
                  {t.craft.fig}
                </span>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-terracotta">
                    {t.craft.interactive}
                  </span>
                  <button
                    type="button"
                    onClick={() => setResetCount((c) => c + 1)}
                    aria-label="Reset 3D orbit"
                    className="inline-flex items-center gap-1 rounded-full border border-hairline px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-ink-2 hover:border-terracotta hover:text-terracotta transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-2.5 w-2.5" />
                    <span>{t.craft.reset}</span>
                  </button>
                </div>
              </div>

              {showScene && nearViewport ? (
                <SolarArtifactCanvas resetTrigger={resetCount} />
              ) : (
                <div aria-hidden="true" className="perf-static-scene relative w-full aspect-square max-h-[460px] rounded-2xl" />
              )}

              <div className="flex items-center justify-between border-t border-hairline pt-3 mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-2">
                <span>{t.craft.hintLeft}</span>
                <span>{t.craft.hintRight}</span>
              </div>
            </div>
          </div>

          {/* Right: Editorial Manifesto */}
          <div className="lg:col-span-7">
            <p className="craft-copy-reveal font-mono text-xs uppercase tracking-[0.2em] text-terracotta mb-3">
              {t.craft.eyebrow}
            </p>
            <h2 className="craft-copy-reveal font-serif text-4xl sm:text-6xl font-medium leading-[1.08] text-ink">
              {t.craft.titleStart}
              <span className="italic text-ink-2">{t.craft.titleAccent}</span>
              {t.craft.titleEnd}
            </h2>
            <p className="craft-copy-reveal mt-6 text-base sm:text-xl leading-relaxed text-ink-2">
              {t.craft.manifestoStart}
              <strong className="font-semibold text-ink">
                {isAr ? "الشمس للبرمجيات" : "Shamsgiyat"}
              </strong>
              {t.craft.manifestoEnd}
            </p>

            <div className="craft-pillars-list mt-12 space-y-6">
              {t.craft.pillars.map((pillar, index) => {
                const Icon = ICONS[index];
                return (
                  <div
                    key={pillar.num}
                    className="craft-pillar-reveal group flex gap-5 border-t border-hairline pt-6"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-hairline bg-page text-terracotta transition-colors duration-300 group-hover:bg-terracotta group-hover:text-cream">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs text-terracotta">
                          {pillar.num}
                        </span>
                        <h3 className="font-serif text-2xl font-medium text-ink">
                          {pillar.title}
                        </h3>
                      </div>
                      <p className="mt-1.5 text-sm sm:text-base leading-relaxed text-ink-3">
                        {pillar.text}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Studio Metrics & Story Link */}
        <div className="mt-16 pt-12 border-t border-hairline grid grid-cols-2 lg:grid-cols-5 gap-6 items-center">
          {studioMetrics.map((m) => (
            <div key={m.val} className="space-y-1">
              <div className="font-serif text-3xl sm:text-4xl font-semibold text-terracotta">
                {m.val}
              </div>
              <div className="font-mono text-[11px] text-ink-3 leading-snug">
                {m.label}
              </div>
            </div>
          ))}

          <div className="col-span-2 lg:col-span-1 flex lg:justify-end">
            <Link
              href="/about"
              data-cursor="magnetic"
              className="inline-flex items-center gap-2 rounded-full border border-hairline bg-page px-5 py-3 font-mono text-xs uppercase tracking-[0.14em] text-ink hover:border-terracotta hover:bg-terracotta hover:text-cream transition-colors"
            >
              <span>{isAr ? "قصة الاستوديو" : "Full Story"}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
