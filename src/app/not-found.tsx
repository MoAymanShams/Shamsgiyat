"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

type VariantId =
  | "horizon"
  | "eclipse"
  | "sundial"
  | "flare"
  | "orbit"
  | "astrolabe";

interface NotFoundVariant {
  id: VariantId;
  arLabel: string;
  enLabel: string;
  arTitle: string;
  enTitle: string;
  arDesc: string;
  enDesc: string;
}

const VARIANTS: NotFoundVariant[] = [
  {
    id: "horizon",
    arLabel: "الأفق",
    enLabel: "Horizon",
    arTitle: "يبدو أن هذا المسار قد غاب خلف الأفق.",
    enTitle: "This path has slipped below the horizon.",
    arDesc:
      "ربما خرج الرابط عن خط الأفق أو انتقل إلى مدار آخر. يمكنك العودة إلى الرئيسية أو تصفح أدوات الاستوديو.",
    enDesc:
      "This link may have dropped out of view or shifted to another orbit. Return home or explore our instruments.",
  },
  {
    id: "eclipse",
    arLabel: "الكسوف",
    enLabel: "Eclipse",
    arTitle: "الصفحة التي تبحث عنها أصبحت وراء الشمس.",
    enTitle: "This page has vanished beyond the sun.",
    arDesc:
      "اختفى هذا الرابط مؤقتاً عن المدار أو تغيّر مساره. عد إلى الرئيسية لاستئناف التصفح.",
    enDesc:
      "This link is temporarily eclipsed or has moved elsewhere. Head back home to continue exploring.",
  },
  {
    id: "sundial",
    arLabel: "الساعة الشمسية",
    enLabel: "Sundial",
    arTitle: "عقرب الساعة الشمسية لم يصل إلى هذا الرابط.",
    enTitle: "The sundial casts no shadow on this link.",
    arDesc:
      "هذا المسار لا يقع ضمن نطاق الميناء حالياً. جرّب العودة إلى الرئيسية أو التواصل مع الدعم.",
    enDesc:
      "This path falls outside the current dial. Return home or reach out to support if you need help.",
  },
  {
    id: "flare",
    arLabel: "التشويش الشمسي",
    enLabel: "Solar Flare",
    arTitle: "تلاشت إشارة هذه الصفحة في وهج الشمس.",
    enTitle: "This page’s signal faded in the solar glare.",
    arDesc:
      "ربما نُقل الرابط أو أُزيل في إصدار جديد. يمكنك العودة إلى الرئيسية لالتقاط الإشارة من جديد.",
    enDesc:
      "The link may have been moved or retired in a recent release. Head home to pick up the signal again.",
  },
  {
    id: "orbit",
    arLabel: "المدار غير المأهول",
    enLabel: "Uncharted Orbit",
    arTitle: "يبدو أنك دخلت مداراً غير مأهول.",
    enTitle: "You’ve drifted into an uncharted orbit.",
    arDesc:
      "هذا المسار غير مسجّل على خريطة الاستوديو الحالية. عد إلى الرئيسية لإعادة ضبط البوصلة.",
    enDesc:
      "This path isn’t charted on our current map. Return home to recalibrate your compass.",
  },
  {
    id: "astrolabe",
    arLabel: "الأسطرلاب",
    enLabel: "Astrolabe",
    arTitle: "لم يجد الأسطرلاب إحداثياً لهذا المسار.",
    enTitle: "The astrolabe locks onto no coordinates here.",
    arDesc:
      "الرابط خارج نطاق الضبط والقياس الحالي. يمكنك العودة إلى الرئيسية أو مراسلتنا عبر صفحة الدعم.",
    enDesc:
      "This link sits outside our calibrated coordinates. Return home or contact support if it should exist.",
  },
];

function HorizonScene() {
  return (
    <div className="relative w-full flex-1 flex flex-col justify-end min-h-[46vh] overflow-hidden">
      {/* Atmospheric sky glow (unified tokens) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[140%]"
        style={{
          background:
            "radial-gradient(ellipse 65% 58% at 50% 96%, var(--nf-glow-core) 0%, var(--nf-glow-mid) 42%, transparent 74%)",
        }}
      />

      {/* Giant orbital rings & setting sun SVG spanning full width */}
      <svg
        viewBox="0 0 1440 420"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-0 h-full w-full pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="shams-sun-grad" cx="50%" cy="38%" r="62%">
            <stop offset="0%" stopColor="#F4C7A1" stopOpacity="0.98" />
            <stop offset="48%" stopColor="#DC6B41" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#BA4F2C" stopOpacity="0.9" />
          </radialGradient>
          <linearGradient id="shams-ring-fade" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#DC6B41" stopOpacity="0.32" />
            <stop offset="75%" stopColor="#DC6B41" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#DC6B41" stopOpacity="0.02" />
          </linearGradient>
          <linearGradient id="shams-horizon-line" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
            <stop offset="22%" stopColor="currentColor" stopOpacity="0.28" />
            <stop offset="50%" stopColor="#DC6B41" stopOpacity="0.85" />
            <stop offset="78%" stopColor="currentColor" stopOpacity="0.28" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
          <clipPath id="above-horizon">
            <rect x="0" y="0" width="1440" height="418" />
          </clipPath>
        </defs>

        {/* Subtle celestial specks */}
        <g className="text-ink-3" fill="currentColor" opacity="0.32">
          <circle cx="180" cy="88" r="1.4" />
          <circle cx="310" cy="146" r="1" />
          <circle cx="430" cy="64" r="1.2" />
          <circle cx="995" cy="72" r="1.3" />
          <circle cx="1140" cy="152" r="1" />
          <circle cx="1275" cy="94" r="1.5" />
          <circle cx="1080" cy="212" r="1" />
          <circle cx="245" cy="224" r="1.1" />
        </g>

        {/* Concentric giant orbital arcs */}
        <g clipPath="url(#above-horizon)" fill="none">
          <circle cx="720" cy="435" r="245" stroke="url(#shams-ring-fade)" strokeWidth="1" />
          <circle cx="720" cy="435" r="355" stroke="url(#shams-ring-fade)" strokeWidth="1" strokeDasharray="3 6" />
          <circle cx="720" cy="435" r="475" stroke="url(#shams-ring-fade)" strokeWidth="0.9" opacity="0.7" />
          <circle cx="720" cy="435" r="610" stroke="url(#shams-ring-fade)" strokeWidth="0.8" opacity="0.45" />
        </g>

        {/* Setting sun disc dipping beneath the horizon */}
        <g clipPath="url(#above-horizon)" className="nf-sun-rise">
          <circle cx="720" cy="462" r="168" fill="url(#shams-sun-grad)" />
          {/* Subtle architectural stripe motif echoing studio identity */}
          <rect x="540" y="392" width="360" height="2" fill="var(--surface-page)" fillOpacity="0.24" />
          <rect x="540" y="405" width="360" height="3.5" fill="var(--surface-page)" fillOpacity="0.34" />
        </g>

        {/* Distant layered dunes/hills on left and right */}
        <path
          d="M0 418 L0 368 Q180 342 360 374 Q510 398 630 418 Z"
          fill="var(--surface-page)"
          fillOpacity="0.65"
        />
        <path
          d="M1440 418 L1440 362 Q1260 338 1070 372 Q920 398 810 418 Z"
          fill="var(--surface-page)"
          fillOpacity="0.65"
        />

        {/* Crisp full-width horizon rule */}
        <line
          x1="0"
          y1="418"
          x2="1440"
          y2="418"
          stroke="url(#shams-horizon-line)"
          strokeWidth="1.5"
          className="text-ink-3 nf-horizon-line"
        />
      </svg>

      {/* Large architectural 404 sitting proudly in the sky above the horizon */}
      <div className="relative z-10 flex flex-col items-center justify-end pb-14 sm:pb-20 px-6">
        <p
          className="nf-fade-up mb-2 font-mono text-[11px] uppercase tracking-[0.34em] text-terracotta/90"
          style={{ animationDelay: "120ms" }}
        >
          SHAMSGIYAT · HORIZON
        </p>
        <div
          aria-hidden="true"
          className="nf-fade-up font-light leading-[0.82] tracking-[-0.04em] text-ink/90"
          style={{
            fontFamily: "var(--font-thmanyah-display), Georgia, serif",
            fontSize: "clamp(6.5rem, 19vw, 15rem)",
            animationDelay: "220ms",
          }}
        >
          404
        </div>
      </div>
    </div>
  );
}

function EclipseOrbitalScene({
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

function SundialScene({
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

function FlareScene({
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

function OrbitScene({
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

function AstrolabeScene({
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

export default function NotFound() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const BackIcon = isAr ? ArrowRight : ArrowLeft;
  const [variantIdx, setVariantIdx] = useState<number | null>(null);

  // Pick a random variant on client mount (null avoids flashing Horizon first & avoids hydration mismatch)
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setVariantIdx(Math.floor(Math.random() * VARIANTS.length));
    });
    return () => cancelAnimationFrame(id);
  }, []);

  if (variantIdx === null) {
    return <main id="main-content" className="min-h-screen w-full bg-page" />;
  }

  const variant = VARIANTS[variantIdx] ?? VARIANTS[0];
  const switcher = null;

  if (variant.id === "eclipse") {
    return (
      <main id="main-content" key="eclipse">
        <EclipseOrbitalScene
          variant={variant}
          isAr={isAr}
          BackIcon={BackIcon}
          switcher={switcher}
        />
      </main>
    );
  }

  if (variant.id === "sundial") {
    return (
      <main id="main-content" key="sundial">
        <SundialScene
          variant={variant}
          isAr={isAr}
          BackIcon={BackIcon}
          switcher={switcher}
        />
      </main>
    );
  }

  if (variant.id === "flare") {
    return (
      <main id="main-content" key="flare">
        <FlareScene
          variant={variant}
          isAr={isAr}
          BackIcon={BackIcon}
          switcher={switcher}
        />
      </main>
    );
  }

  if (variant.id === "orbit") {
    return (
      <main id="main-content" key="orbit">
        <OrbitScene
          variant={variant}
          isAr={isAr}
          BackIcon={BackIcon}
          switcher={switcher}
        />
      </main>
    );
  }

  if (variant.id === "astrolabe") {
    return (
      <main id="main-content" key="astrolabe">
        <AstrolabeScene
          variant={variant}
          isAr={isAr}
          BackIcon={BackIcon}
          switcher={switcher}
        />
      </main>
    );
  }

  return (
    <main
      id="main-content"
      key="horizon"
      className="relative flex min-h-screen w-full flex-col bg-page text-ink overflow-x-hidden"
    >
      {/* Horizon scene */}
      <HorizonScene />

      {/* Lower canvas: editorial title, description, and actions BELOW the horizon */}
      <section className="relative z-10 w-full flex-1 flex flex-col items-center justify-start px-6 pt-12 pb-16 sm:pt-16 text-center">
        {/* Soft reflection under the horizon line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28"
          style={{
            background:
              "radial-gradient(ellipse 38% 100% at 50% 0%, rgba(220,107,65,0.12) 0%, transparent 75%)",
          }}
        />

        <div className="nf-fade-up relative z-10 max-w-2xl">
          <h1
            className={`font-serif font-medium text-ink [text-wrap:balance] ${
              isAr
                ? "text-3xl leading-[1.24] sm:text-5xl"
                : "text-3xl leading-[1.12] tracking-[-0.015em] sm:text-[3.1rem]"
            }`}
          >
            {isAr ? variant.arTitle : variant.enTitle}
          </h1>

          <p className="mx-auto mt-5 max-w-lg text-sm leading-relaxed text-ink-2 sm:text-base [text-wrap:balance]">
            {isAr ? variant.arDesc : variant.enDesc}
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full bg-[var(--btn-primary-bg)] px-7 py-3 text-sm font-medium text-[var(--btn-primary-fg)] transition-opacity hover:opacity-90"
            >
              <BackIcon className="h-4 w-4" aria-hidden="true" />
              {isAr ? "العودة للرئيسية" : "Back to home"}
            </Link>

            <Link
              href="/support"
              className="inline-flex items-center rounded-full border border-hairline px-7 py-3 text-sm font-medium text-ink-2 transition-colors hover:border-terracotta hover:text-terracotta"
            >
              {isAr ? "تواصل مع الدعم" : "Contact support"}
            </Link>
          </div>
        </div>

        {/* Unobtrusive variant switcher anchored near the bottom */}
        <div className="relative z-10 mt-auto pt-14">{switcher}</div>
      </section>
    </main>
  );
}
