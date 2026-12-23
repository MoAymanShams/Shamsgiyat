"use client";

import { useState } from "react";
import { LocalizedLink as Link } from "@/components/LocalizedLink";
import type { ArrowLeft } from "lucide-react";
import type { NotFoundVariant } from "./types";

export function AstrolabeScene({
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
  const [alidadeAngle, setAlidadeAngle] = useState<number>(isAr ? 316 : 44);
  const [isTracking, setIsTracking] = useState(false);

  // Authentic planispheric astrolabe geometry calibrated to Cairo latitude (30°N)
  const CX = 280;
  const CY = 310;
  const R_OUTER = 228; // Outer mater bezel
  const R_CAP = 198; // Tropic of Capricorn (plate rim)
  const R_EQ = R_CAP * Math.tan(((90 - 23.44) * Math.PI) / 360); // Equator ≈ 130
  const R_CAN = R_CAP * Math.tan(((90 - 2 * 23.44) * Math.PI) / 360); // Tropic of Cancer ≈ 85.4

  const phi = (30 * Math.PI) / 180; // Cairo 30°N

  // True stereographic almucantar altitude circles (h = 0°, 15°, 30°, 45°, 60°, 75°)
  const almucantars = [0, 15, 30, 45, 60, 75].map((hDeg) => {
    const h = (hDeg * Math.PI) / 180;
    const denom = Math.sin(phi) + Math.sin(h);
    const cy = CY - (R_EQ * Math.cos(phi)) / denom;
    const r = (R_EQ * Math.cos(h)) / denom;
    return { hDeg, cy, r };
  });

  // Eccentric Ecliptic circle (Rete) tangent to Capricorn (bottom) & Cancer (top)
  const eclipticR = (R_CAP + R_CAN) / 2;
  const eclipticCY = CY + (R_CAP - R_CAN) / 2;

  // 72 limb degree ticks (every 5°)
  const limbTicks = Array.from({ length: 72 }, (_, i) => {
    const deg = i * 5;
    const rad = ((deg - 90) * Math.PI) / 180;
    const isMajor = deg % 30 === 0;
    const isMid = deg % 15 === 0 && !isMajor;
    const inner = isMajor ? R_CAP + 2 : isMid ? R_CAP + 10 : R_CAP + 16;
    return {
      deg,
      x1: CX + Math.cos(rad) * inner,
      y1: CY + Math.sin(rad) * inner,
      x2: CX + Math.cos(rad) * R_OUTER,
      y2: CY + Math.sin(rad) * R_OUTER,
      isMajor,
    };
  });

  // Classical Rete star pointers (tapered flame-like tips around the ecliptic)
  const starPointers = [
    { x: CX - 118, y: CY - 54, rot: -38, len: 22 },
    { x: CX + 96, y: CY - 82, rot: 46, len: 20 },
    { x: CX - 64, y: CY + 114, rot: 145, len: 22 },
    { x: CX + 116, y: CY + 78, rot: 122, len: 18 },
    { x: CX + 22, y: CY - 108, rot: 8, len: 16 },
    { x: CX - 134, y: CY + 36, rot: -108, len: 19 },
    { x: CX + 38, y: CY + 132, rot: 168, len: 20 },
  ];

  // Live cursor tracking to rotate the Alidade pointer smoothly
  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = 560 / rect.width;
    const scaleY = 580 / rect.height;
    const mx = (e.clientX - rect.left) * scaleX - CX;
    const my = (e.clientY - rect.top) * scaleY - CY;
    const deg = (Math.atan2(my, mx) * 180) / Math.PI + 90;
    const normalized = ((Math.round(deg) % 360) + 360) % 360;
    setAlidadeAngle(normalized);
    setIsTracking(true);
  };

  const handlePointerLeave = () => {
    setIsTracking(false);
  };

  return (
    <div className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-page text-ink">
      {/* Subtle warm radial atmosphere centered behind the astrolabe */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isAr
            ? "radial-gradient(circle at 26% 50%, var(--nf-glow-core) 0%, var(--nf-glow-mid) 30%, transparent 62%)"
            : "radial-gradient(circle at 74% 50%, var(--nf-glow-core) 0%, var(--nf-glow-mid) 30%, transparent 62%)",
        }}
      />

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center gap-10 px-6 py-14 lg:flex-row lg:justify-between lg:gap-14 lg:px-12">
        {/* Start side: Editorial copy & locked 404 — each block tossed in from a different corner */}
        <div className="max-w-lg text-center lg:text-start">
          <p className="nf-toss-tr font-mono text-[11px] uppercase tracking-[0.34em] text-terracotta">
            SHAMSGIYAT · ASTROLABE · 30°N
          </p>

          <div
            dir="ltr"
            className="nf-toss-tl mx-auto mt-3 w-fit font-light leading-[0.82] tracking-[-0.04em] text-ink/92 lg:mx-0"
            style={{
              fontFamily: "var(--font-thmanyah-display), Georgia, serif",
              fontSize: "clamp(6rem, 15vw, 13rem)",
            }}
          >
            404
          </div>

          <h1
            className={`nf-toss-side mt-5 font-serif font-medium text-ink [text-wrap:balance] ${
              isAr
                ? "text-3xl leading-[1.24] sm:text-5xl"
                : "text-3xl leading-[1.12] tracking-[-0.015em] sm:text-[3.05rem]"
            }`}
          >
            {headline}
          </h1>

          <p className="nf-toss-br mx-auto mt-4 max-w-md text-sm leading-relaxed text-ink-2 sm:text-base lg:mx-0 [text-wrap:balance]">
            {desc}
          </p>

          <div className="nf-toss-btns mt-8 flex flex-wrap items-center justify-center gap-3.5 lg:justify-start">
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

          {/* Live Alidade calibration readout */}
          <p className="mt-7 font-mono text-[10px] uppercase tracking-[0.22em] text-ink-3">
            {isTracking
              ? `${isAr ? "زاوية العضادة:" : "ALIDADE:"} ${alidadeAngle}° · ${isAr ? "لا توجد إحداثيات" : "NO LOCK"}`
              : isAr
                ? "حرّك المؤشر فوق الأسطرلاب لتدوير العضادة"
                : "Move cursor over the astrolabe to rotate the alidade"}
          </p>
        </div>

        {/* End side: Authentic interactive planispheric Astrolabe tossed in from the opposite corner */}
        <div
          className={`relative w-full max-w-[460px] shrink-0 ${
            isAr ? "nf-toss-bl" : "nf-toss-br"
          }`}
        >
          <svg
            viewBox="0 0 560 580"
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            className="h-full w-full overflow-visible cursor-crosshair"
            role="img"
            aria-label={isAr ? "أسطرلاب فلكي تفاعلي" : "Interactive planispheric astrolabe"}
          >
            <defs>
              <clipPath id="astrolabe-plate-clip">
                <circle cx={CX} cy={CY} r={R_CAP} />
              </clipPath>
              <radialGradient id="astrolabe-plate-bg" cx="50%" cy="46%" r="54%">
                <stop offset="0%" stopColor="var(--nf-glow-core)" stopOpacity="0.28" />
                <stop offset="72%" stopColor="var(--nf-glow-mid)" stopOpacity="0.08" />
                <stop offset="100%" stopColor="var(--nf-glow-mid)" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Kursi (authentic lobed throne) & Halaqa (suspension ring) */}
            <g fill="none" stroke="var(--nf-accent)" strokeOpacity="0.72">
              <path
                d={`M ${CX - 54} ${CY - R_OUTER + 6} Q ${CX - 46} ${CY - R_OUTER - 20} ${CX - 18} ${CY - R_OUTER - 28} Q ${CX} ${CY - R_OUTER - 42} ${CX + 18} ${CY - R_OUTER - 28} Q ${CX + 46} ${CY - R_OUTER - 20} ${CX + 54} ${CY - R_OUTER + 6}`}
                fill="var(--surface-page)"
                strokeWidth="1.4"
              />
              {/* Suspension shackle & ring */}
              <circle cx={CX} cy={CY - R_OUTER - 40} r="5" fill="var(--nf-accent)" fillOpacity="0.85" />
              <circle cx={CX} cy={CY - R_OUTER - 58} r="14" strokeWidth="1.6" />
            </g>

            {/* Outer Mater bezel & recessed plate */}
            <circle cx={CX} cy={CY} r={R_OUTER} fill="var(--surface-page)" stroke="var(--nf-accent)" strokeOpacity="0.65" strokeWidth="1.6" />
            <circle cx={CX} cy={CY} r={R_OUTER - 5} fill="none" stroke="var(--nf-orbit)" strokeWidth="0.9" />
            <circle cx={CX} cy={CY} r={R_CAP} fill="url(#astrolabe-plate-bg)" stroke="var(--nf-orbit)" strokeWidth="1.1" />

            {/* 72 degree ticks along the limb */}
            <g>
              {limbTicks.map((t) => (
                <line
                  key={t.deg}
                  x1={t.x1.toFixed(1)}
                  y1={t.y1.toFixed(1)}
                  x2={t.x2.toFixed(1)}
                  y2={t.y2.toFixed(1)}
                  stroke={t.isMajor ? "var(--nf-accent)" : "var(--nf-orbit)"}
                  strokeOpacity={t.isMajor ? 0.9 : 0.72}
                  strokeWidth={t.isMajor ? 1.4 : 0.85}
                />
              ))}
            </g>

            {/* Engraved Plate: Almucantars, Tropics, Equator & Meridians (clipped strictly to plate) */}
            <g clipPath="url(#astrolabe-plate-clip)" fill="none">
              {/* Perpendicular cardinal meridian & prime vertical axes */}
              <line x1={CX - R_CAP} y1={CY} x2={CX + R_CAP} y2={CY} stroke="var(--nf-orbit-soft)" strokeWidth="0.9" />
              <line x1={CX} y1={CY - R_CAP} x2={CX} y2={CY + R_CAP} stroke="var(--nf-orbit-soft)" strokeWidth="0.9" />

              {/* True Almucantar altitude arcs for 30°N */}
              {almucantars.map((alm) => (
                <circle
                  key={alm.hDeg}
                  cx={CX}
                  cy={alm.cy.toFixed(1)}
                  r={alm.r.toFixed(1)}
                  stroke={alm.hDeg === 0 ? "var(--nf-accent)" : "var(--nf-orbit-soft)"}
                  strokeOpacity={alm.hDeg === 0 ? 0.65 : 0.85}
                  strokeWidth={alm.hDeg === 0 ? 1.3 : 0.85}
                />
              ))}

              {/* Tropic of Cancer & Equator */}
              <circle cx={CX} cy={CY} r={R_EQ.toFixed(1)} stroke="var(--nf-orbit)" strokeWidth="1" strokeDasharray="3 5" />
              <circle cx={CX} cy={CY} r={R_CAN.toFixed(1)} stroke="var(--nf-orbit)" strokeWidth="1" />

              {/* Rete: Eccentric Ecliptic Ring */}
              <circle
                cx={CX}
                cy={eclipticCY.toFixed(1)}
                r={eclipticR.toFixed(1)}
                stroke="var(--nf-accent)"
                strokeOpacity="0.62"
                strokeWidth="1.6"
              />
              <circle
                cx={CX}
                cy={eclipticCY.toFixed(1)}
                r={(eclipticR - 10).toFixed(1)}
                stroke="var(--nf-accent)"
                strokeOpacity="0.28"
                strokeWidth="0.85"
              />

              {/* Classical flame-shaped star pointers (kawakib) */}
              {starPointers.map((st, idx) => (
                <g key={idx} transform={`translate(${st.x}, ${st.y}) rotate(${st.rot})`}>
                  <path
                    d={`M -4 0 Q -2 ${-st.len * 0.55} 0 ${-st.len} Q 2 ${-st.len * 0.55} 4 0 Z`}
                    fill="var(--nf-accent)"
                    fillOpacity="0.68"
                  />
                  <circle cx="0" cy="0" r="2.2" fill="var(--nf-highlight)" />
                </g>
              ))}
            </g>

            {/* Cardinal degree numerals */}
            <g className="font-mono" fontSize="9.5" fill="var(--nf-accent)" opacity="0.72">
              <text x={CX} y={CY - R_OUTER + 16} textAnchor="middle" dominantBaseline="central">0°</text>
              <text x={CX + R_OUTER - 16} y={CY} textAnchor="middle" dominantBaseline="central">90°</text>
              <text x={CX} y={CY + R_OUTER - 15} textAnchor="middle" dominantBaseline="central">180°</text>
              <text x={CX - R_OUTER + 18} y={CY} textAnchor="middle" dominantBaseline="central">270°</text>
            </g>

            {/* Rotating Interactive Alidade (العضادة) pivoted at center Qutb */}
            <g
              transform={`rotate(${alidadeAngle} ${CX} ${CY})`}
              style={{
                transition: isTracking ? "transform 90ms ease-out" : "transform 450ms ease-out",
              }}
            >
              {/* Double-ended tapered sighting rule */}
              <polygon
                points={`${CX},${CY - R_OUTER + 8} ${CX + 5.5},${CY - 12} ${CX + 5.5},${CY + 12} ${CX},${CY + R_OUTER - 8} ${CX - 5.5},${CY + 12} ${CX - 5.5},${CY - 12}`}
                fill="var(--nf-accent)"
                fillOpacity="0.92"
              />
              {/* Sighting vanes (diopter notches) */}
              <rect x={CX - 9} y={CY - 118} width="18" height="4" rx="1" fill="var(--nf-accent-deep)" />
              <rect x={CX - 9} y={CY + 114} width="18" height="4" rx="1" fill="var(--nf-accent-deep)" />
              {/* Center luminous tip highlight */}
              <circle cx={CX} cy={CY - R_OUTER + 12} r="2.2" fill="var(--nf-highlight)" />
            </g>

            {/* Central Qutb pivot pin & Al-Faras lock */}
            <circle cx={CX} cy={CY} r="14" fill="var(--surface-page)" stroke="var(--nf-accent)" strokeWidth="1.4" />
            <circle cx={CX} cy={CY} r="6.5" fill="var(--nf-accent)" />
            <circle cx={CX} cy={CY} r="2.4" fill="var(--nf-highlight)" />
          </svg>
        </div>
      </div>

      {/* Bottom switcher */}
      <div className="relative z-10 px-6 pb-8">{switcher}</div>
    </div>
  );
}

