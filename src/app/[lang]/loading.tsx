"use client";

import { useLanguage } from "@/components/LanguageProvider";

const BREATH_RINGS = [
  { r: 30, strokeWidth: 1.7, op: 0.88, scale: 1.12, delay: "0ms", dash: undefined },
  { r: 44, strokeWidth: 1.25, op: 0.62, scale: 1.18, delay: "90ms", dash: undefined },
  { r: 58, strokeWidth: 0.95, op: 0.4, scale: 1.22, delay: "180ms", dash: "5 5" },
  { r: 72, strokeWidth: 0.75, op: 0.24, scale: 1.26, delay: "270ms", dash: "2 6" },
];

export default function Loading() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";

  return (
    <div
      role="status"
      aria-live="polite"
      className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-page px-6 text-ink"
    >
      <div className="nf-loading-enter relative z-10 flex flex-col items-center">
        {/* Breathing sun exhaling crisp orbital rings outward & inhaling them back in */}
        <svg
          viewBox="0 0 200 200"
          className="h-44 w-44 overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="nf-breath-sun-grad" cx="42%" cy="38%" r="65%">
              <stop offset="0%" stopColor="var(--nf-highlight)" />
              <stop offset="55%" stopColor="var(--nf-accent)" />
              <stop offset="100%" stopColor="var(--nf-accent-deep)" />
            </radialGradient>
          </defs>

          {/* Distinct concentric orbital rings expanding & pulling back */}
          {BREATH_RINGS.map((ring, idx) => (
            <circle
              key={idx}
              cx="100"
              cy="100"
              r={ring.r}
              fill="none"
              stroke="var(--nf-accent)"
              strokeWidth={ring.strokeWidth}
              strokeDasharray={ring.dash}
              className="nf-breath-ring"
              style={{
                ["--ring-op" as string]: `${ring.op}`,
                ["--ring-scale" as string]: `${ring.scale}`,
                ["--ring-delay" as string]: ring.delay,
              }}
            />
          ))}

          {/* Crisp central solar core (zero fuzzy glow) */}
          <circle
            cx="100"
            cy="100"
            r="16"
            fill="url(#nf-breath-sun-grad)"
            className="nf-breath-sun"
          />
        </svg>

        <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.26em] text-terracotta">
          {isAr ? "جارٍ إشراق الشمس…" : "Sun is rising…"}
        </p>
      </div>
    </div>
  );
}
