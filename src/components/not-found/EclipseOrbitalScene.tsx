"use client";

import { LocalizedLink as Link } from "@/components/LocalizedLink";
import type { ArrowLeft } from "lucide-react";
import type { NotFoundVariant } from "./types";

export function EclipseOrbitalScene({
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

  // Single true center for ALL concentric WIDE ELLIPTICAL orbits (viewBox 1200 x 680)
  const CX = 600;
  const CY = 152;
  const R_ECLIPSE = 128;
  const ASPECT = 1.85; // wide panoramic elliptical ratio (rx / ry)

  const orbits = {
    o1: { ry: 222, rx: 222 * ASPECT }, // Headline true elliptical arc
    o2: { ry: 288, rx: 288 * ASPECT }, // Description true elliptical arc
    o3: { ry: 372, rx: 372 * ASPECT }, // Buttons true elliptical arc
    o4: { ry: 455, rx: 455 * ASPECT }, // Outer atmospheric ellipse
  };

  // True SVG elliptical arc path along the bottom half, reading left→right upright
  const ellipseArcPath = (rx: number, ry: number, halfAngleDeg = 70) => {
    const a = (halfAngleDeg * Math.PI) / 180;
    const x1 = (CX - rx * Math.sin(a)).toFixed(2);
    const y1 = (CY + ry * Math.cos(a)).toFixed(2);
    const x2 = (CX + rx * Math.sin(a)).toFixed(2);
    const y2 = (CY + ry * Math.cos(a)).toFixed(2);
    return `M ${x1} ${y1} A ${rx.toFixed(2)} ${ry.toFixed(2)} 0 0 0 ${x2} ${y2}`;
  };

  // Exact parametric position & tangent angle for the two buttons on o3
  const btnParamDeg = 16;
  const btnRad = (btnParamDeg * Math.PI) / 180;
  const btnLeftX = CX - orbits.o3.rx * Math.sin(btnRad);
  const btnRightX = CX + orbits.o3.rx * Math.sin(btnRad);
  const btnY = CY + orbits.o3.ry * Math.cos(btnRad);

  // Tangent angle along bottom ellipse at +btnRad (derivative wrt θ from left→right)
  const slopeRad = Math.atan2(
    orbits.o3.ry * Math.sin(btnRad),
    orbits.o3.rx * Math.cos(btnRad)
  );
  const btnTiltDeg = (slopeRad * 180) / Math.PI;

  const primaryBtnContent = (
    <Link
      href="/"
      className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[var(--btn-primary-bg)] px-6 py-2.5 text-sm font-medium text-[var(--btn-primary-fg)] shadow-lg transition-transform hover:scale-105"
    >
      <BackIcon className="h-4 w-4" aria-hidden="true" />
      {isAr ? "العودة للرئيسية" : "Back to home"}
    </Link>
  );

  const secondaryBtnContent = (
    <Link
      href="/support"
      className="inline-flex items-center whitespace-nowrap rounded-full border border-hairline bg-page/90 backdrop-blur-sm px-6 py-2.5 text-sm font-medium text-ink-2 transition-all hover:border-terracotta hover:text-terracotta hover:scale-105"
    >
      {isAr ? "تواصل مع الدعم" : "Contact support"}
    </Link>
  );

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-between overflow-hidden bg-page text-ink">
      {/* Ambient glow anchored directly at the true eclipse center (unified tokens) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 52% 42% at 50% 24%, var(--nf-glow-core) 0%, var(--nf-glow-mid) 30%, transparent 72%)",
        }}
      />

      {/* Unified single-center wide elliptical orbital system */}
      <div className="relative z-10 flex w-full flex-1 flex-col items-center justify-center px-2 pt-4 pb-4">
        <h1 className="sr-only">{headline}</h1>
        <p className="sr-only">{desc}</p>

        <div className="relative w-full max-w-[1200px] aspect-[1200/680]">
          {/* Eyebrow centered above the eclipse */}
          <p
            className="nf-fade-in pointer-events-none absolute left-1/2 top-[1%] -translate-x-1/2 whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.34em] text-terracotta/90"
            style={{ animationDelay: "120ms" }}
          >
            SHAMSGIYAT · ECLIPSE
          </p>

          {/* True concentric SVG elliptical orbits + curved text */}
          <svg
            viewBox="0 0 1200 680"
            className="h-full w-full overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="true-sun-rim" cx="42%" cy="28%" r="70%">
                <stop offset="0%" stopColor="#FFF2DF" />
                <stop offset="38%" stopColor="#F4C7A1" />
                <stop offset="72%" stopColor="#DC6B41" />
                <stop offset="100%" stopColor="#BA4F2C" />
              </radialGradient>
              <radialGradient id="true-diamond" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFF8EE" stopOpacity="1" />
                <stop offset="35%" stopColor="#F4C7A1" stopOpacity="0.78" />
                <stop offset="100%" stopColor="#DC6B41" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="true-ring-fade" cx="50%" cy="23%" r="58%">
                <stop offset="0%" stopColor="#DC6B41" stopOpacity="0.32" />
                <stop offset="75%" stopColor="#DC6B41" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#DC6B41" stopOpacity="0.04" />
              </radialGradient>

              <linearGradient id="four-fade-left" x1="0%" y1="0%" x2="25%" y2="100%">
                <stop offset="0%" stopColor="currentColor" stopOpacity="0.92" />
                <stop offset="48%" stopColor="currentColor" stopOpacity="0.52" />
                <stop offset="86%" stopColor="currentColor" stopOpacity="0.04" />
              </linearGradient>
              <linearGradient id="four-fade-right" x1="100%" y1="0%" x2="75%" y2="100%">
                <stop offset="0%" stopColor="currentColor" stopOpacity="0.92" />
                <stop offset="48%" stopColor="currentColor" stopOpacity="0.52" />
                <stop offset="86%" stopColor="currentColor" stopOpacity="0.04" />
              </linearGradient>

              {/* True elliptical textPaths sharing exact center (CX, CY) */}
              <path id="true-headline-arc" d={ellipseArcPath(orbits.o1.rx, orbits.o1.ry, 74)} fill="none" />
              <path id="true-desc-arc" d={ellipseArcPath(orbits.o2.rx, orbits.o2.ry, 76)} fill="none" />
            </defs>

            {/* Full true concentric wide ellipses */}
            <g fill="none">
              <ellipse cx={CX} cy={CY} rx={orbits.o1.rx} ry={orbits.o1.ry} stroke="url(#true-ring-fade)" strokeWidth="0.95" strokeDasharray="3 6" />
              <ellipse cx={CX} cy={CY} rx={orbits.o2.rx} ry={orbits.o2.ry} stroke="url(#true-ring-fade)" strokeWidth="0.85" />
              <ellipse cx={CX} cy={CY} rx={orbits.o3.rx} ry={orbits.o3.ry} stroke="#DC6B41" strokeOpacity="0.34" strokeWidth="1.1" strokeDasharray="4 7" />
              <ellipse cx={CX} cy={CY} rx={orbits.o4.rx} ry={orbits.o4.ry} stroke="url(#true-ring-fade)" strokeWidth="0.7" opacity="0.65" />
            </g>

            {/* Subtle celestial specks */}
            <g className="text-ink-3" fill="currentColor" opacity="0.32">
              <circle cx="145" cy="96" r="1.4" />
              <circle cx="1055" cy="88" r="1.3" />
              <circle cx="72" cy="340" r="1.2" />
              <circle cx="1128" cy="355" r="1.1" />
              <circle cx="245" cy="560" r="1" />
              <circle cx="965" cy="575" r="1.3" />
            </g>

            {/* Left tilted & half-eclipsed 4 — emerges smoothly from behind the eclipsed sun */}
            <g className="text-ink" transform={`rotate(12 ${CX - 188} ${CY + 16})`}>
              <g className="nf-four-emerge-left">
                <text
                  x={CX - 190}
                  y={CY + 104}
                  textAnchor="middle"
                  fontSize="310"
                  fontWeight="300"
                  style={{ fontFamily: "var(--font-thmanyah-display), Georgia, serif" }}
                  fill="url(#four-fade-left)"
                >
                  4
                </text>
              </g>
            </g>

            {/* Right tilted & half-eclipsed 4 — emerges smoothly from behind the eclipsed sun */}
            <g className="text-ink" transform={`rotate(-12 ${CX + 188} ${CY + 16})`}>
              <g className="nf-four-emerge-right">
                <text
                  x={CX + 190}
                  y={CY + 104}
                  textAnchor="middle"
                  fontSize="310"
                  fontWeight="300"
                  style={{ fontFamily: "var(--font-thmanyah-display), Georgia, serif" }}
                  fill="url(#four-fade-right)"
                >
                  4
                </text>
              </g>
            </g>

            {/* Center 0: True solar eclipse disc */}
            <g>
              <circle cx={CX} cy={CY} r={R_ECLIPSE + 20} fill="none" stroke="#F4C7A1" strokeOpacity="0.24" strokeWidth="1" />
              <circle cx={CX} cy={CY} r={R_ECLIPSE} fill="url(#true-sun-rim)" />
              <g className="nf-eclipse-moon">
                <circle cx={CX + 10} cy={CY + 24} r={R_ECLIPSE - 6} fill="var(--surface-page)" />
                <circle cx={CX + 10} cy={CY + 24} r={R_ECLIPSE - 6} fill="none" stroke="#DC6B41" strokeOpacity="0.28" strokeWidth="1" />
              </g>
              <g className="nf-diamond-pulse" transform={`translate(${CX - 42}, ${CY - 118})`}>
                <circle r="26" fill="url(#true-diamond)" />
                <line x1="-18" y1="0" x2="18" y2="0" stroke="#FFF8EE" strokeOpacity="0.88" strokeWidth="1.1" />
                <line x1="0" y1="-18" x2="0" y2="18" stroke="#FFF8EE" strokeOpacity="0.88" strokeWidth="1.1" />
                <circle r="3.4" fill="#FFF8EE" />
              </g>
            </g>

            {/* Curved headline riding exact wide ellipse o1 — sweeps in from the RIGHT along the orbit */}
            <text
              className="nf-fade-in fill-ink font-serif"
              style={{
                fontSize: isAr ? "33px" : "29px",
                fontWeight: 500,
                animationDelay: "180ms",
              }}
              direction={isAr ? "rtl" : "ltr"}
            >
              <textPath
                href="#true-headline-arc"
                startOffset="50%"
                textAnchor="middle"
              >
                <animate
                  attributeName="startOffset"
                  from="78%"
                  to="50%"
                  dur="1.05s"
                  fill="freeze"
                  calcMode="spline"
                  keySplines="0.22 1 0.36 1"
                />
                {headline}
              </textPath>
            </text>

            {/* Curved description riding exact wide ellipse o2 — sweeps in from the LEFT along the orbit */}
            <text
              className="nf-fade-in fill-ink-2"
              style={{
                fontSize: isAr ? "17.5px" : "16px",
                fontWeight: 400,
                animationDelay: "280ms",
              }}
              direction={isAr ? "rtl" : "ltr"}
            >
              <textPath
                href="#true-desc-arc"
                startOffset="50%"
                textAnchor="middle"
              >
                <animate
                  attributeName="startOffset"
                  from="22%"
                  to="50%"
                  dur="1.15s"
                  fill="freeze"
                  calcMode="spline"
                  keySplines="0.22 1 0.36 1"
                />
                {desc}
              </textPath>
            </text>

            {/* Exact anchor nodes on o3 beneath the buttons */}
            <circle cx={btnLeftX} cy={btnY} r="3.5" fill="#DC6B41" fillOpacity="0.8" />
            <circle cx={btnRightX} cy={btnY} r="3.5" fill="#DC6B41" fillOpacity="0.8" />
          </svg>

          {/* Action buttons sweeping in from opposite sides along the elliptical orbit o3 */}
          <div
            className="nf-orbit-btn-left absolute z-20"
            style={{
              left: `${(btnLeftX / 1200) * 100}%`,
              top: `${(btnY / 680) * 100}%`,
              ["--btn-tilt" as string]: `${btnTiltDeg.toFixed(2)}deg`,
              transform: `translate(-50%, -50%) rotate(${btnTiltDeg.toFixed(2)}deg)`,
            }}
          >
            {isAr ? secondaryBtnContent : primaryBtnContent}
          </div>

          <div
            className="nf-orbit-btn-right absolute z-20"
            style={{
              left: `${(btnRightX / 1200) * 100}%`,
              top: `${(btnY / 680) * 100}%`,
              ["--btn-tilt" as string]: `${(-btnTiltDeg).toFixed(2)}deg`,
              transform: `translate(-50%, -50%) rotate(${(-btnTiltDeg).toFixed(2)}deg)`,
            }}
          >
            {isAr ? primaryBtnContent : secondaryBtnContent}
          </div>
        </div>
      </div>

      {/* Quiet bottom switcher */}
      <div className="relative z-20 px-6 pb-8">{switcher}</div>
    </div>
  );
}

