"use client";

import { LocalizedLink as Link } from "@/components/LocalizedLink";
import type { ArrowLeft } from "lucide-react";
import type { NotFoundVariant } from "./types";

export function SundialScene({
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

  // Base geometry (Arabic): Shadow + gnomon on the LEFT (36% top → 20% bottom), Sun on the RIGHT.
  // English is an EXACT 100% horizontal mirror (transform: scaleX(-1)) — Shadow + gnomon on the RIGHT, Sun on the LEFT.
  const topPct = 36;
  const botPct = 20;

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-page text-ink"
    >
      {/* Background lighting, shadow & gnomon layer — mirrored cleanly for English */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{ transform: isAr ? undefined : "scaleX(-1)" }}
      >
        <div>
        {/* Warm sunlit plane (unified tokens) */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            clipPath: `polygon(${topPct}% 0, 100% 0, 100% 100%, ${botPct}% 100%)`,
            background:
              "radial-gradient(ellipse 76% 82% at 88% 10%, var(--nf-glow-core) 0%, var(--nf-glow-mid) 44%, transparent 82%)",
          }}
        />

        {/* Oversized shadow + penumbra + gnomon needle locked inside ONE single rotating container around (23.52%, 78%) */}
        <div className="nf-sundial-sweep pointer-events-none absolute inset-0">
          {/* Oversized shadow plane extending past viewport edges so no gap appears during rotation */}
          <div
            className="absolute -inset-[100%] cursor-none pointer-events-auto"
            style={{
              // In -inset-[100%] (300% x 300% box), original 0..100% sits at 33.33%..66.67%
              // Line goes through (33.33% + 36%/3, 33.33%) = (45.33%, 33.33%) and (33.33% + 20%/3, 66.67%) = (40.00%, 66.67%)
              // Extrapolated to y=0% → x=50.67%, y=100% → x=34.67%
              clipPath: "polygon(0 0, 50.67% 0, 34.67% 100%, 0 100%)",
              background:
                "linear-gradient(104deg, var(--sundial-shadow-start) 20%, var(--sundial-shadow-mid) 42%, var(--sundial-shadow-end) 56%)",
            }}
          />

          {/* Subtle shadow vignette darkening the far corner */}
          <div
            className="pointer-events-none absolute -inset-[100%]"
            style={{
              clipPath: "polygon(0 0, 50.67% 0, 34.67% 100%, 0 100%)",
              background:
                "radial-gradient(ellipse 60% 60% at 30% 65%, var(--sundial-vignette) 0%, transparent 65%)",
            }}
          />

          {/* Architectural Sundial Gnomon Hand — rides the exact same rotating frame */}
          <svg
            viewBox="0 0 1000 1000"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
          <defs>
            <linearGradient id="gnomon-clean-line" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F4C7A1" stopOpacity="0.45" />
              <stop offset="30%" stopColor="#DC6B41" stopOpacity="0.95" />
              <stop offset="78%" stopColor="#DC6B41" stopOpacity="1" />
              <stop offset="100%" stopColor="#BA4F2C" stopOpacity="0.65" />
            </linearGradient>
            <linearGradient id="gnomon-cast-shadow" x1="100%" y1="0%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#120604" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#120604" stopOpacity="0" />
            </linearGradient>
          </defs>

          {(() => {
            const xTop = topPct * 10;
            const xBot = botPct * 10;
            const dx = xBot - xTop;
            const dy = 1000;
            const len = Math.hypot(dx, dy);
            const nx = -dy / len;
            const ny = dx / len;
            const pt = (t: number) => ({ x: xTop + dx * t, y: dy * t });
            const pivot = pt(0.78);
            const tip = pt(0.0);

            const ticks = Array.from({ length: 28 }, (_, i) => {
              const t = 0.06 + (i / 27) * 0.68;
              const p = pt(t);
              const major = i % 5 === 0;
              const tickLen = major ? 12 : 6;
              return (
                <line
                  key={i}
                  x1={p.x.toFixed(1)}
                  y1={p.y.toFixed(1)}
                  x2={(p.x + nx * tickLen).toFixed(1)}
                  y2={(p.y + ny * tickLen).toFixed(1)}
                  stroke="#DC6B41"
                  strokeOpacity={major ? 0.58 : 0.28}
                  strokeWidth={major ? 1.3 : 0.9}
                  vectorEffect="non-scaling-stroke"
                />
              );
            });

            const halfBase = 5.5;
            const needlePoly = [
              `${tip.x.toFixed(1)},${tip.y.toFixed(1)}`,
              `${(pivot.x - nx * halfBase).toFixed(1)},${(pivot.y - ny * halfBase).toFixed(1)}`,
              `${(xBot - nx * 2.5).toFixed(1)},${(1000 - ny * 2.5).toFixed(1)}`,
              `${(xBot + nx * 2.5).toFixed(1)},${(1000 + ny * 2.5).toFixed(1)}`,
              `${(pivot.x + nx * halfBase).toFixed(1)},${(pivot.y + ny * halfBase).toFixed(1)}`,
            ].join(" ");

            const shadowPoly = [
              `${tip.x.toFixed(1)},${tip.y.toFixed(1)}`,
              `${(pivot.x + nx * 22).toFixed(1)},${(pivot.y + ny * 22).toFixed(1)}`,
              `${(xBot + nx * 30).toFixed(1)},${(1000 + ny * 30).toFixed(1)}`,
              `${xBot.toFixed(1)},1000`,
            ].join(" ");

            return (
              <>
                <polygon points={shadowPoly} fill="url(#gnomon-cast-shadow)" />
                {ticks}
                <polygon points={needlePoly} fill="url(#gnomon-clean-line)" />
              </>
            );
          })()}
          </svg>
        </div>

        {/* Perfect circular pivot pin & counterweight ring */}
        <div
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border border-terracotta/50 bg-page shadow-md"
          style={{
            left: `${topPct + (botPct - topPct) * 0.78}%`,
            top: "78%",
          }}
        >
          <div className="flex h-4 w-4 items-center justify-center rounded-full bg-terracotta">
            <div className="h-1.5 w-1.5 rounded-full bg-page" />
          </div>
        </div>

        <div
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full border-[1.5px] border-terracotta/85 bg-page"
          style={{
            left: `${topPct + (botPct - topPct) * 0.9}%`,
            top: "90%",
          }}
        >
          <div className="h-1.5 w-1.5 rounded-full bg-terracotta/70" />
        </div>
        </div>
      </div>

      {/* Main composition — rotates around the exact same pivot rivet at the exact same speed as the gnomon */}
      <div
        className={`relative z-10 flex w-full flex-1 items-center py-12 px-6 md:px-0 ${
          isAr ? "nf-sundial-reveal-rtl" : "nf-sundial-reveal-ltr"
        }`}
      >
        <div
          className="flex w-full md:w-[54%] flex-col md:ms-[6%] md:me-auto items-start text-start"
          style={{
            transform: `rotate(${isAr ? 10 : -10}deg)`,
            transformOrigin: "center center",
          }}
        >
          <p
            className="nf-fade-up font-mono text-[11px] uppercase tracking-[0.34em] text-terracotta"
            style={{ animationDelay: "120ms" }}
          >
            SHAMSGIYAT · SUNDIAL
          </p>

          <div
            dir="ltr"
            className="nf-fade-up relative my-2 inline-block cursor-none font-light leading-[0.82] tracking-[-0.04em] text-ink"
            style={{
              fontFamily: "var(--font-thmanyah-display), Georgia, serif",
              fontSize: "clamp(5.5rem, 15vw, 13rem)",
              animationDelay: "220ms",
            }}
          >
            404
          </div>

          <h1
            className={`nf-fade-up mt-3 max-w-lg font-serif font-medium text-ink [text-wrap:balance] ${
              isAr
                ? "text-3xl leading-[1.24] sm:text-4xl lg:text-[2.75rem]"
                : "text-3xl leading-[1.12] tracking-[-0.015em] sm:text-4xl lg:text-[2.85rem]"
            }`}
            style={{ animationDelay: "320ms" }}
          >
            {headline}
          </h1>

          <p
            className="nf-fade-up mt-4 max-w-md text-sm leading-relaxed text-ink-2 sm:text-base [text-wrap:balance]"
            style={{ animationDelay: "420ms" }}
          >
            {desc}
          </p>

          <div
            className="nf-fade-up mt-8 flex flex-wrap items-center gap-3.5"
            style={{ animationDelay: "520ms" }}
          >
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

      {/* Bottom switcher — untouched, centered */}
      <div className="relative z-10 px-6 pb-8">{switcher}</div>
    </div>
  );
}

