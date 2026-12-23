"use client";

import { LocalizedLink as Link } from "@/components/LocalizedLink";
import type { ArrowLeft } from "lucide-react";
import type { NotFoundVariant } from "./types";

export function FlareScene({
  variant,
  isAr,
  BackIcon,
  switcher,
}: {
  variant: NotFoundVariant;
  isAr: boolean;
  BackIcon: typeof ArrowLeft;
  switcher: React.ReactNode;
}) {
  const headline = isAr ? variant.arTitle : variant.enTitle;
  const desc = isAr ? variant.arDesc : variant.enDesc;

  // Refined optical dissolve bands — subtle drift + progressive soft blur (solar glare, not harsh TV glitch)
  const slices = [
    { top: "51%", h: "9%", dx: 2, op: 0.78, blur: 0.3 },
    { top: "61%", h: "8%", dx: -4, op: 0.56, blur: 0.8 },
    { top: "70%", h: "7.5%", dx: 6, op: 0.36, blur: 1.4 },
    { top: "78.5%", h: "6.5%", dx: -8, op: 0.2, blur: 2.1 },
    { top: "86%", h: "6%", dx: 10, op: 0.09, blur: 2.8 },
  ];

  // Lock numeral font metric across BOTH Arabic & English so clipPath slices identically
  const numeralFont = "var(--font-thmanyah-display), Georgia, serif";

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-between overflow-hidden bg-page text-ink">
      {/* High-intensity atmospheric solar glare core (both daylight & dusk) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[34%] -translate-y-1/2 h-[480px]"
        style={{
          background: "var(--flare-halo)",
        }}
      />

      {/* Restrained dashed interference rings — just 2 delicate whispers */}
      <svg
        viewBox="0 0 1440 820"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <g fill="none" stroke="#DC6B41">
          <circle cx="720" cy="300" r="245" strokeOpacity="0.14" strokeWidth="0.9" strokeDasharray="18 14 3 14" />
          <circle cx="720" cy="300" r="390" strokeOpacity="0.08" strokeWidth="0.8" strokeDasharray="4 16" />
        </g>
      </svg>

      {/* Main composition */}
      <div className="relative z-10 flex w-full flex-1 flex-col items-center justify-center pt-14 pb-8 text-center">
        <p
          className="nf-fade-up mb-5 font-mono text-[11px] uppercase tracking-[0.36em] text-terracotta/90"
          style={{ animationDelay: "120ms" }}
        >
          SHAMSGIYAT · SOLAR FLARE
        </p>

        {/* Horizontal optical flare band + dissolving 404 */}
        <div className="relative flex w-full items-center justify-center py-8 sm:py-12">
          {/* Broad soft ambient anamorphic wash (theme-aware high-intensity glare + living breathe) */}
          <div
            aria-hidden="true"
            className="nf-flare-pulse pointer-events-none absolute inset-x-0 top-1/2 h-28 sm:h-40 blur-2xl opacity-95"
            style={{
              background:
                "linear-gradient(90deg, transparent 2%, rgba(220,107,65,0.22) 20%, var(--flare-wash-mid) 42%, var(--flare-wash-core) 50%, var(--flare-wash-mid) 58%, rgba(220,107,65,0.22) 80%, transparent 98%)",
            }}
          />

          {/* Subtle translucent lens flare rings — fewer, larger, calmer */}
          <svg
            viewBox="0 0 1440 240"
            preserveAspectRatio="xMidYMid slice"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <circle cx="315" cy="120" r="46" fill="#F4C7A1" fillOpacity="0.04" stroke="#DC6B41" strokeOpacity="0.14" strokeWidth="0.9" />
            <circle cx="465" cy="120" r="24" fill="#DC6B41" fillOpacity="0.05" />
            <circle cx="975" cy="120" r="28" fill="#DC6B41" fillOpacity="0.05" />
            <circle cx="1125" cy="120" r="54" fill="#F4C7A1" fillOpacity="0.04" stroke="#DC6B41" strokeOpacity="0.13" strokeWidth="0.9" />
          </svg>

          {/* Giant 404: crisp intact top fading optically into blurred drifting terracotta bands */}
          <div
            dir="ltr"
            className="nf-fade-up relative z-10 inline-block"
            style={{ animationDelay: "180ms" }}
          >
            <span
              className="block font-light leading-[0.82] tracking-[-0.04em] text-ink"
              style={{
                fontFamily: numeralFont,
                fontSize: "clamp(7rem, 22vw, 18rem)",
                clipPath: "inset(0 0 49% 0)",
                textShadow: "0 0 40px rgba(244,199,161,0.26)",
              }}
            >
              404
            </span>

            {slices.map((slice, idx) => (
              <span
                key={idx}
                aria-hidden="true"
                className="nf-flare-slice pointer-events-none absolute inset-0 block font-light leading-[0.82] tracking-[-0.04em]"
                style={{
                  fontFamily: numeralFont,
                  fontSize: "clamp(7rem, 22vw, 18rem)",
                  color: "var(--flare-slice-color)",
                  clipPath: `inset(${slice.top} 0 calc(100% - ${slice.top} - ${slice.h}) 0)`,
                  ["--slice-dx" as string]: `${slice.dx}px`,
                  ["--slice-op" as string]: `${slice.op}`,
                  ["--slice-blur" as string]: `${slice.blur}px`,
                  ["--slice-delay" as string]: `${160 + idx * 65}ms`,
                  transform: `translateX(${slice.dx}px)`,
                  opacity: slice.op,
                  filter: `blur(${slice.blur}px)`,
                }}
              >
                404
              </span>
            ))}
          </div>

          {/* High-intensity feathered flare streak blending OVER the optical horizon seam */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 z-20 -translate-y-1/2 h-[4px] blur-[1.5px] opacity-95"
            style={{
              background:
                "linear-gradient(90deg, transparent 4%, rgba(220,107,65,0.34) 24%, var(--flare-streak-mid) 44%, var(--flare-streak-core) 50%, var(--flare-streak-mid) 56%, rgba(220,107,65,0.34) 76%, transparent 96%)",
            }}
          />
        </div>

        {/* Calm balanced editorial copy below (tuned for both Arabic & English) */}
        <div
          className="nf-fade-up mt-5 max-w-xl px-6 text-center"
          style={{ animationDelay: "320ms" }}
        >
          <h1
            className={`font-serif font-medium text-ink [text-wrap:balance] ${
              isAr
                ? "text-3xl leading-[1.26] sm:text-5xl"
                : "text-3xl leading-[1.12] tracking-[-0.015em] sm:text-[3.1rem]"
            }`}
          >
            {headline}
          </h1>

          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-ink-2 sm:text-base [text-wrap:balance]">
            {desc}
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full bg-[var(--btn-primary-bg)] px-7 py-3 text-sm font-medium text-[var(--btn-primary-fg)] shadow-lg transition-opacity hover:opacity-90"
            >
              <BackIcon className="h-4 w-4" aria-hidden="true" />
              {isAr ? "العودة للرئيسية" : "Back to home"}
            </Link>

            <Link
              href="/support"
              className="inline-flex items-center rounded-full border border-hairline bg-page/75 backdrop-blur-sm px-7 py-3 text-sm font-medium text-ink-2 transition-colors hover:border-terracotta hover:text-terracotta"
            >
              {isAr ? "تواصل مع الدعم" : "Contact support"}
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom switcher */}
      <div className="relative z-10 px-6 pb-8">{switcher}</div>
    </div>
  );
}

