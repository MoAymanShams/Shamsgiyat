"use client";

import { useEffect, useRef, useState } from "react";

const GOLD_MOTES = [
  { top: "10%", left: "8%", size: 5, speed: 90 },
  { top: "18%", left: "86%", size: 4, speed: 130 },
  { top: "28%", left: "16%", size: 6, speed: 70 },
  { top: "36%", left: "92%", size: 5, speed: 110 },
  { top: "48%", left: "6%", size: 4, speed: 150 },
  { top: "55%", left: "82%", size: 6, speed: 85 },
  { top: "66%", left: "14%", size: 5, speed: 120 },
  { top: "74%", left: "89%", size: 4, speed: 95 },
  { top: "84%", left: "11%", size: 6, speed: 140 },
  { top: "90%", left: "76%", size: 5, speed: 105 },
];

const RULER_TICKS = [0, 144, 288, 432, 576, 720, 864, 1008];

/**
 * Full-page artistic studio backdrop for Khayal:
 * Drafting & 45-degree calligraphy guides, parallax brushstrokes, watercolor blooms,
 * 8-axis mandala compass, linen weave, vignette, gold motes, drafting margin scale,
 * scroll-driven color shift, and live ink sync with the interactive canvas.
 */
export function KhayalStudioBackdrop({ isDark }: { isDark: boolean }) {
  const brushTopRef = useRef<SVGSVGElement>(null);
  const brushBottomRef = useRef<SVGSVGElement>(null);
  const mandalaRef = useRef<SVGSVGElement>(null);
  const bloomMainRef = useRef<HTMLDivElement>(null);
  const bloomWarmRef = useRef<HTMLDivElement>(null);
  const rulerRef = useRef<HTMLDivElement>(null);
  const scrollShiftRef = useRef<HTMLDivElement>(null);
  const motesRef = useRef<(HTMLSpanElement | null)[]>([]);

  const [liveInk, setLiveInk] = useState<string>("#1D5C54");

  // 9. Live Ink Sync from KhayalExperience
  useEffect(() => {
    const onInkChange = (e: Event) => {
      const hex = (e as CustomEvent<string>).detail;
      if (typeof hex === "string" && hex.startsWith("#")) {
        setLiveInk(hex);
      }
    };
    window.addEventListener("shams:khayal-ink", onInkChange);
    return () => window.removeEventListener("shams:khayal-ink", onInkChange);
  }, []);

  // Scroll-driven parallax, mandala rotation, palette shift & motes
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));

      if (brushTopRef.current) {
        brushTopRef.current.style.transform = `translate3d(${-progress * 90}px, ${progress * 70}px, 0) rotate(${-6 + progress * 4}deg)`;
      }
      if (brushBottomRef.current) {
        brushBottomRef.current.style.transform = `translate3d(${progress * 110}px, ${-progress * 80}px, 0) rotate(${8 - progress * 5}deg)`;
      }
      if (mandalaRef.current) {
        mandalaRef.current.style.transform = `translate(-50%, -50%) rotate(${progress * 45}deg) scale(${1 + Math.sin(progress * Math.PI) * 0.08})`;
      }
      if (bloomMainRef.current) {
        bloomMainRef.current.style.transform = `translate3d(${Math.sin(progress * Math.PI) * -120}px, ${progress * 150}px, 0)`;
      }
      if (bloomWarmRef.current) {
        bloomWarmRef.current.style.transform = `translate3d(${Math.sin(progress * Math.PI) * 100}px, ${-progress * 140}px, 0)`;
      }
      if (rulerRef.current) {
        rulerRef.current.style.transform = `translate3d(0, ${-progress * 180}px, 0)`;
      }
      if (scrollShiftRef.current) {
        scrollShiftRef.current.style.opacity = String(
          (isDark ? 0.14 : 0.18) + progress * (isDark ? 0.18 : 0.22)
        );
      }
      motesRef.current.forEach((mote, i) => {
        if (!mote) return;
        const speed = GOLD_MOTES[i]?.speed ?? 100;
        mote.style.transform = `translate3d(0, ${-progress * speed}px, 0)`;
      });
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isDark]);

  // 1. Calligraphy 45-deg & Drafting Square Grid
  const draftingGridSvg = encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144" viewBox="0 0 144 144" fill="none"><path d="M36 0V144M72 0V144M108 0V144M0 36H144M0 72H144M0 108H144" stroke="${
      isDark ? "#F0C674" : "#142238"
    }" stroke-width="0.6" stroke-opacity="${
      isDark ? "0.055" : "0.055"
    }"/><path d="M144 0V144M0 144H144" stroke="${
      isDark ? "#F0C674" : "#9A5A1E"
    }" stroke-width="0.9" stroke-opacity="${
      isDark ? "0.11" : "0.1"
    }"/><path d="M0 144L144 0" stroke="${
      isDark ? "#F0C674" : "#1D5C54"
    }" stroke-width="0.55" stroke-dasharray="4 6" stroke-opacity="${
      isDark ? "0.055" : "0.06"
    }"/></svg>`
  );

  // 4. Full-page linen weave SVG
  const linenNoiseSvg = encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>`
  );

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* 1. Drafting & 45° Calligraphy Grid */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `url("data:image/svg+xml,${draftingGridSvg}")`,
          backgroundSize: "144px 144px",
        }}
      />

      {/* 3 & 9. Watercolor Pigment Blooms (synced to Live Ink Color) */}
      <div
        ref={bloomMainRef}
        className="absolute -top-32 -end-24 h-[620px] w-[620px] will-change-transform transition-colors duration-700"
        style={{
          borderRadius: "42% 58% 65% 35% / 44% 38% 62% 56%",
          background: `radial-gradient(circle at 40% 45%, ${liveInk} 0%, var(--app-surface) 52%, transparent 75%)`,
          opacity: isDark ? 0.34 : 0.24,
          filter: "blur(68px)",
        }}
      />

      <div
        ref={bloomWarmRef}
        className="absolute -bottom-36 -start-24 h-[600px] w-[600px] will-change-transform transition-colors duration-700"
        style={{
          borderRadius: "58% 42% 38% 62% / 52% 60% 40% 48%",
          background:
            "radial-gradient(circle at 55% 50%, var(--app-gold, var(--app-accent)) 0%, var(--app-surface) 50%, transparent 74%)",
          opacity: isDark ? 0.24 : 0.34,
          filter: "blur(72px)",
        }}
      />

      {/* 6. Scroll-Driven Warm Amber Palette Shift */}
      <div
        ref={scrollShiftRef}
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          background:
            "linear-gradient(160deg, transparent 15%, var(--app-surface) 55%, var(--app-gold, var(--app-accent)) 100%)",
          opacity: isDark ? 0.14 : 0.18,
        }}
      />

      {/* 5. Centered 8-Axis Mandala Compass Guides */}
      <svg
        ref={mandalaRef}
        viewBox="0 0 600 600"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[720px] h-[720px] will-change-transform"
        style={{ opacity: isDark ? 0.065 : 0.06 }}
      >
        <circle
          cx="300"
          cy="300"
          r="260"
          fill="none"
          stroke="var(--app-gold, var(--app-accent))"
          strokeWidth="1"
          strokeDasharray="6 8"
        />
        <circle
          cx="300"
          cy="300"
          r="175"
          fill="none"
          stroke="var(--app-gold, var(--app-accent))"
          strokeWidth="0.9"
          strokeDasharray="4 6"
        />
        {[0, 45, 90, 135].map((deg) => (
          <line
            key={deg}
            x1="300"
            y1="20"
            x2="300"
            y2="580"
            stroke="var(--app-gold, var(--app-accent))"
            strokeWidth="0.9"
            strokeDasharray="5 7"
            transform={`rotate(${deg} 300 300)`}
          />
        ))}
      </svg>

      {/* 2. Parallax Calligraphy Brushstroke Ribbons */}
      <svg
        ref={brushTopRef}
        viewBox="0 0 800 220"
        className="absolute top-12 -end-24 w-[680px] will-change-transform transition-colors duration-700"
        style={{ opacity: isDark ? 0.14 : 0.11 }}
      >
        <path
          d="M20 160 C 180 40, 390 210, 760 50"
          fill="none"
          stroke={liveInk}
          strokeWidth="38"
          strokeLinecap="round"
        />
      </svg>

      <svg
        ref={brushBottomRef}
        viewBox="0 0 800 220"
        className="absolute bottom-10 -start-24 w-[700px] will-change-transform"
        style={{ opacity: isDark ? 0.11 : 0.12 }}
      >
        <path
          d="M30 60 C 230 190, 470 20, 770 150"
          fill="none"
          stroke="var(--app-gold, var(--app-accent))"
          strokeWidth="28"
          strokeLinecap="round"
        />
      </svg>

      {/* 8. Floating Gold Leaf & Chalk Motes */}
      {GOLD_MOTES.map((m, idx) => (
        <span
          key={idx}
          ref={(el) => {
            motesRef.current[idx] = el;
          }}
          className="absolute rounded-[2px] rotate-45 will-change-transform"
          style={{
            top: m.top,
            left: m.left,
            width: m.size,
            height: m.size,
            backgroundColor: "var(--app-gold, var(--app-accent))",
            opacity: isDark ? 0.32 : 0.28,
          }}
        />
      ))}

      {/* 10. Drafting Margin Scale */}
      <div
        ref={rulerRef}
        className="hidden xl:flex flex-col gap-20 fixed top-24 start-3 font-mono text-[9px] tracking-[0.12em] will-change-transform"
        style={{
          color: "var(--app-gold, var(--app-muted))",
          opacity: isDark ? 0.24 : 0.3,
        }}
      >
        {RULER_TICKS.map((tick) => (
          <div key={tick} className="flex items-center gap-1.5">
            <span className="h-[1px] w-2.5 bg-current" />
            <span>{tick}</span>
          </div>
        ))}
      </div>

      {/* 4. Full-Page Linen & Canvas Weave Texture */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `url("data:image/svg+xml,${linenNoiseSvg}")`,
          backgroundSize: "220px 220px",
          opacity: isDark ? 0.035 : 0.045,
          mixBlendMode: isDark ? "screen" : "multiply",
        }}
      />

      {/* 7. Studio Vignette */}
      <div
        className="absolute inset-0"
        style={{
          background: isDark
            ? "radial-gradient(ellipse 85% 75% at 50% 50%, transparent 48%, rgba(6, 10, 18, 0.52) 100%)"
            : "radial-gradient(ellipse 85% 75% at 50% 50%, transparent 55%, rgba(20, 34, 56, 0.09) 100%)",
        }}
      />
    </div>
  );
}
