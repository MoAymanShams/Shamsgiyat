"use client";

import { LocalizedLink as Link } from "@/components/LocalizedLink";
import type { ArrowLeft } from "lucide-react";
import type { NotFoundVariant } from "./types";

export function OrbitScene({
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

  // Single true sun center & 3 concentric elliptical orbits (viewBox 1440 x 820)
  const VW = 1440;
  const VH = 820;
  const CX = 1410;
  const CY = 410;
  const O1 = { rx: 490, ry: 315 }; // Orbit 1: Headline words stacked along the arc
  const O2 = { rx: 740, ry: 445 }; // Orbit 2: Description phrases stacked along the arc
  const O3 = { rx: 990, ry: 575 }; // Orbit 3: Two action buttons anchored along the arc

  // Exact point on the left half of ellipse (x = CX - rx*cos(a), y = CY + ry*sin(a))
  const ptOn = (orbit: { rx: number; ry: number }, deg: number) => {
    const rad = (deg * Math.PI) / 180;
    const x = CX - orbit.rx * Math.cos(rad);
    const y = CY + orbit.ry * Math.sin(rad);
    return {
      leftPct: isAr ? (x / VW) * 100 : ((VW - x) / VW) * 100,
      topPct: (y / VH) * 100,
      x,
      y,
    };
  };

  // Word-by-word headline items on Orbit 1 (evenly spread along the arc)
  const headlineWords = isAr
    ? ["يبدو", "أنك", "دخلت", "مداراً", "غير", "مأهول."]
    : ["You’ve", "drifted", "into", "an", "uncharted", "orbit."];

  const headlineNodes = headlineWords.map((word, idx) => {
    const t = headlineWords.length > 1 ? idx / (headlineWords.length - 1) : 0.5;
    const deg = -48 + t * 96; // smooth sweep top→bottom
    return { word, ...ptOn(O1, deg) };
  });

  // Word-by-word description items spread smoothly along Orbit 2
  const descWords = desc.split(/\s+/).filter(Boolean);
  const descSpanDeg = 104; // -52° → +52° along the middle dashed orbit
  const descNodes = descWords.map((word, idx) => {
    const t = descWords.length > 1 ? idx / (descWords.length - 1) : 0.5;
    const deg = -52 + t * descSpanDeg;
    return { phrase: word, ...ptOn(O2, deg) };
  });

  // Two buttons on Orbit 3
  const btnPrimaryPos = ptOn(O3, 18);
  const btnSecondaryPos = ptOn(O3, 35);

  return (
    <div className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-page text-ink">
      <h1 className="sr-only">{headline}</h1>
      <p className="sr-only">{desc}</p>

      {/* Radiant atmospheric glow anchored at the side sun */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isAr
            ? "radial-gradient(circle at 96% 50%, var(--nf-glow-core) 0%, var(--nf-glow-mid) 28%, transparent 62%)"
            : "radial-gradient(circle at 4% 50%, var(--nf-glow-core) 0%, var(--nf-glow-mid) 28%, transparent 62%)",
        }}
      />

      {/* Unified desktop canvas: SVG orbits + exact polar-pinned word/phrase/button nodes */}
      <div className="relative hidden lg:block w-full flex-1 min-h-[700px]">
        <svg
          viewBox={`0 0 ${VW} ${VH}`}
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
          style={{ transform: isAr ? undefined : "scaleX(-1)" }}
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="side-orbit-sun" cx="45%" cy="45%" r="60%">
              <stop offset="0%" stopColor="var(--nf-highlight)" stopOpacity="0.96" />
              <stop offset="48%" stopColor="var(--nf-accent)" stopOpacity="0.92" />
              <stop offset="100%" stopColor="var(--nf-accent-deep)" stopOpacity="0.88" />
            </radialGradient>
          </defs>

          {/* Subtle celestial specks */}
          <g fill="var(--nf-star)">
            <circle cx="140" cy="115" r="1.4" />
            <circle cx="420" cy="86" r="1" />
            <circle cx="520" cy="710" r="1.2" />
            <circle cx="185" cy="640" r="1.1" />
            <circle cx="780" cy="118" r="1.1" />
          </g>

          {/* 3 true concentric elliptical orbits around the sun */}
          <g fill="none">
            <ellipse cx={CX} cy={CY} rx={O1.rx} ry={O1.ry} stroke="var(--nf-orbit)" strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
            <ellipse cx={CX} cy={CY} rx={O2.rx} ry={O2.ry} stroke="var(--nf-orbit-soft)" strokeWidth="1" strokeDasharray="4 8" vectorEffect="non-scaling-stroke" />
            <ellipse cx={CX} cy={CY} rx={O3.rx} ry={O3.ry} stroke="var(--nf-orbit-soft)" strokeWidth="0.95" vectorEffect="non-scaling-stroke" />
          </g>

          {/* Clean side sun disc */}
          <circle cx={CX} cy={CY} r="165" fill="url(#side-orbit-sun)" />
        </svg>

        {/* Orbit 1: Headline words pinned one per line along the inner orbit */}
        {headlineNodes.map((node, i) => (
          <span
            key={`hw-${i}`}
            className={`nf-fade-up absolute z-10 whitespace-nowrap font-serif font-medium text-ink text-3xl xl:text-[2.6rem] leading-none -translate-y-1/2 ${
              isAr ? "pl-5 -translate-x-full" : "pr-5"
            }`}
            style={{
              left: `${node.leftPct}%`,
              top: `${node.topPct}%`,
              animationDelay: `${120 + i * 75}ms`,
            }}
          >
            {node.word}
          </span>
        ))}

        {/* Orbit 2: Description words pinned one per line along the middle orbit */}
        {descNodes.map((node, i) => (
          <span
            key={`dp-${i}`}
            className={`nf-fade-in absolute z-10 whitespace-nowrap text-xs xl:text-[13.5px] text-ink-2 leading-none -translate-y-1/2 ${
              isAr ? "pl-3.5 -translate-x-full" : "pr-3.5"
            }`}
            style={{
              left: `${node.leftPct}%`,
              top: `${node.topPct}%`,
              animationDelay: `${260 + i * 45}ms`,
            }}
          >
            {node.phrase}
          </span>
        ))}

        {/* Orbit 3: Action buttons pinned strictly on the outer orbit */}
        <Link
          href="/"
          className="absolute z-20 inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[var(--btn-primary-bg)] px-7 py-3 text-sm font-medium text-[var(--btn-primary-fg)] shadow-lg -translate-x-1/2 -translate-y-1/2 transition-transform hover:scale-105"
          style={{
            left: `${btnPrimaryPos.leftPct}%`,
            top: `${btnPrimaryPos.topPct}%`,
          }}
        >
          <BackIcon className="h-4 w-4" aria-hidden="true" />
          {isAr ? "العودة للرئيسية" : "Back to home"}
        </Link>

        <Link
          href="/support"
          className="absolute z-20 inline-flex items-center whitespace-nowrap rounded-full border border-hairline bg-page/85 backdrop-blur-sm px-7 py-3 text-sm font-medium text-ink-2 -translate-x-1/2 -translate-y-1/2 transition-all hover:border-terracotta hover:text-terracotta hover:scale-105"
          style={{
            left: `${btnSecondaryPos.leftPct}%`,
            top: `${btnSecondaryPos.topPct}%`,
          }}
        >
          {isAr ? "تواصل مع الدعم" : "Contact support"}
        </Link>

        {/* Lone burning 404 meteor sphere outside all 3 orbits (upper far side) */}
        <div
          className={`nf-orbit-meteor absolute z-10 top-[10%] flex items-center justify-center ${
            isAr ? "left-[6%]" : "right-[6%]"
          }`}
        >
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute top-1/2 z-0 ${
              isAr ? "left-1/2 origin-left" : "right-1/2 origin-right"
            } h-28 w-72`}
            style={{
              transform: isAr ? "translateY(-50%) scaleX(-1)" : "translateY(-50%)",
            }}
          >
            <div
              className="absolute inset-y-4 left-0 right-0 blur-2xl opacity-70"
              style={{
                background:
                  "linear-gradient(90deg, var(--nf-glow-core) 0%, var(--nf-glow-mid) 38%, transparent 92%)",
                clipPath: "polygon(0 30%, 100% 0, 100% 100%, 0 70%)",
              }}
            />
            <svg viewBox="0 0 360 120" className="relative h-full w-full overflow-visible">
              <defs>
                <linearGradient id="orb-meteor-main" x1="0%" y1="50%" x2="100%" y2="50%">
                  <stop offset="0%" stopColor="var(--nf-highlight)" stopOpacity="0.92" />
                  <stop offset="30%" stopColor="var(--nf-accent)" stopOpacity="0.72" />
                  <stop offset="100%" stopColor="var(--nf-accent-deep)" stopOpacity="0" />
                </linearGradient>
              </defs>
              <polygon points="0,46 330,60 0,74" fill="url(#orb-meteor-main)" opacity="0.45" />
              <line x1="0" y1="60" x2="345" y2="60" stroke="url(#orb-meteor-main)" strokeWidth="2" />
              <circle cx="115" cy="46" r="2" fill="var(--nf-highlight)" opacity="0.8" />
              <circle cx="170" cy="72" r="1.6" fill="var(--nf-accent)" opacity="0.7" />
              <circle cx="228" cy="54" r="1.3" fill="var(--nf-highlight)" opacity="0.5" />
            </svg>
          </div>

          <div
            dir="ltr"
            className="relative z-10 flex h-44 w-44 xl:h-52 xl:w-52 flex-col items-center justify-center rounded-full border border-terracotta/55 bg-page/90 backdrop-blur-md shadow-xl"
            style={{ boxShadow: "0 0 42px -6px var(--nf-glow-core)" }}
          >
            <span
              className="font-light leading-none tracking-[-0.04em] text-ink"
              style={{
                fontFamily: "var(--font-thmanyah-display), Georgia, serif",
                fontSize: "clamp(3.4rem, 5.5vw, 4.8rem)",
              }}
            >
              404
            </span>
            <span className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.24em] text-terracotta">
              {isAr ? "خارج المدار" : "OUT OF ORBIT"}
            </span>
          </div>
        </div>
      </div>

      {/* Clean stacked fallback for mobile / tablet screens */}
      <div className="relative z-10 flex lg:hidden flex-1 flex-col items-center justify-center gap-6 px-6 py-16 text-center">
        <div
          dir="ltr"
          className="flex h-40 w-40 flex-col items-center justify-center rounded-full border border-terracotta/55 bg-page/90 shadow-lg"
        >
          <span
            className="font-light leading-none tracking-[-0.04em] text-ink text-6xl"
            style={{ fontFamily: "var(--font-thmanyah-display), Georgia, serif" }}
          >
            404
          </span>
          <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.22em] text-terracotta">
            {isAr ? "خارج المدار" : "OUT OF ORBIT"}
          </span>
        </div>
        <h2 className="font-serif text-3xl font-medium text-ink [text-wrap:balance]">
          {headline}
        </h2>
        <p className="max-w-sm text-sm leading-relaxed text-ink-2 [text-wrap:balance]">
          {desc}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-[var(--btn-primary-bg)] px-6 py-2.5 text-sm font-medium text-[var(--btn-primary-fg)]"
          >
            <BackIcon className="h-4 w-4" aria-hidden="true" />
            {isAr ? "العودة للرئيسية" : "Back to home"}
          </Link>
          <Link
            href="/support"
            className="inline-flex items-center rounded-full border border-hairline px-6 py-2.5 text-sm font-medium text-ink-2"
          >
            {isAr ? "تواصل مع الدعم" : "Contact support"}
          </Link>
        </div>
      </div>

      {/* Bottom switcher */}
      <div className="relative z-20 px-6 pb-8">{switcher}</div>
    </div>
  );
}

