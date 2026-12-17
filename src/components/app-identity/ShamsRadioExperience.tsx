"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ArrowLeft, ArrowUpRight, Download, ShieldCheck } from "lucide-react";
import { getLocalizedApp, type AppRelease } from "@/data/apps";
import { useLanguage } from "@/components/LanguageProvider";
import { useStudioTheme } from "@/components/ThemeProvider";

interface ShamsRadioExperienceProps {
  app: AppRelease;
}

const SCHEMATIC_CALLOUTS = [
  {
    code: "NODE_A1 // RF-FRONTEND",
    part: "L1 10.7MHz · C1 47pF",
    freq: "88.0 — 94.5 MHz",
  },
  {
    code: "NODE_B2 // PLL-SYNTH",
    part: "XTAL 19.0kHz · R2 4.7kΩ",
    freq: "94.6 — 99.8 MHz",
  },
  {
    code: "NODE_C3 // DSP-BUFFER",
    part: "FIFO 64KB · ZERO-JITTER",
    freq: "99.9 — 104.2 MHz",
  },
  {
    code: "NODE_D4 // DAC-STAGE",
    part: "BALANCED 24-BIT · GND ⏚",
    freq: "104.3 — 108.0 MHz",
  },
];

export function ShamsRadioExperience({ app }: ShamsRadioExperienceProps) {
  const { lang, t } = useLanguage();
  const { theme } = useStudioTheme();
  const isAr = lang === "ar";
  const isDark = theme === "dusk";
  const localized = getLocalizedApp(app, lang);

  const rootRef = useRef<HTMLDivElement>(null);
  const [fieldCoord, setFieldCoord] = useState({
    mhz: "98.40",
    phase: "+042°",
    dbm: "-38",
  });

  const benchmarks = localized.benchmarks ?? app.benchmarks ?? [];
  const latestRelease = localized.changelog[0] ?? app.changelog[0];

  // Live cursor-reactive RF field coordinates in peripheral HUD
  useEffect(() => {
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        const nx = e.clientX / Math.max(1, window.innerWidth);
        const ny = e.clientY / Math.max(1, window.innerHeight);
        const mhz = (88 + nx * 20).toFixed(2);
        const deg = Math.round((ny - 0.5) * 180);
        const phase = `${deg >= 0 ? "+" : ""}${String(deg).padStart(3, "0")}°`;
        const dbm = `-${Math.round(32 + Math.hypot(nx - 0.5, ny - 0.5) * 28)}`;
        setFieldCoord({ mhz, phase, dbm });
      });
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  // GSAP entrance + smooth scroll-linked multi-depth parallax
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-radio-reveal]",
        { y: 36, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.95,
          stagger: 0.09,
          ease: "power3.out",
        }
      );
    }, root);

    const parallaxNodes = Array.from(
      root.querySelectorAll<HTMLElement>("[data-parallax-speed]")
    );

    let scrollRaf = 0;
    const onScroll = () => {
      if (scrollRaf) return;
      scrollRaf = window.requestAnimationFrame(() => {
        scrollRaf = 0;
        const sy = window.scrollY;
        for (const el of parallaxNodes) {
          const speed = parseFloat(el.dataset.parallaxSpeed || "0");
          el.style.transform = `translate3d(0, ${Math.round(sy * speed)}px, 0)`;
        }
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (scrollRaf) window.cancelAnimationFrame(scrollRaf);
      window.removeEventListener("scroll", onScroll);
      ctx.revert();
    };
  }, []);

  const haloStyle: React.CSSProperties = {
    background: isDark
      ? "radial-gradient(ellipse at center, rgba(9,11,15,0.84) 18%, rgba(9,11,15,0.45) 54%, transparent 80%)"
      : "radial-gradient(ellipse at center, rgba(237,233,223,0.88) 20%, rgba(237,233,223,0.48) 56%, transparent 82%)",
  };

  const emitFieldPulse = (e: React.MouseEvent) => {
    window.dispatchEvent(
      new CustomEvent("shams:radio-pulse", {
        detail: { x: e.clientX, y: e.clientY },
      })
    );
  };

  return (
    <div
      ref={rootRef}
      className="relative w-full overflow-x-clip select-none sm:select-auto"
    >
      {/* =====================================================================
          PERIPHERAL EDGE-TO-EDGE ELECTRONIC TELEMETRY WIRE (0vw -> 100vw)
      ===================================================================== */}
      <div className="relative w-full px-[3.5vw] pt-2 pb-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/#apps"
            data-cursor="magnetic"
            className="group inline-flex items-center gap-3 text-xs font-mono uppercase tracking-[0.16em] transition-opacity hover:opacity-80"
            style={{ color: "var(--app-ink)" }}
          >
            <span
              className="inline-flex h-2.5 w-2.5 rounded-full ring-4"
              style={{
                backgroundColor: "var(--app-accent)",
                boxShadow: "0 0 12px var(--app-accent)",
                "--tw-ring-color": isDark
                  ? "rgba(255,90,31,0.2)"
                  : "rgba(217,68,18,0.16)",
              } as React.CSSProperties}
            />
            <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180 transition-transform group-hover:-translate-x-1 rtl:group-hover:translate-x-1" />
            <span>{t.apps.all}</span>
          </Link>

          {/* Live RF Electromagnetic Field Readout */}
          <div
            dir="ltr"
            className="flex flex-wrap items-center gap-4 font-mono text-[11px] tracking-[0.16em] uppercase"
          >
            <span style={{ color: "var(--app-accent)" }}>
              ● λ {fieldCoord.mhz} MHz
            </span>
            <span style={{ color: "var(--app-muted)" }}>
              φ {fieldCoord.phase}
            </span>
            <span className="hidden sm:inline" style={{ color: "var(--app-muted)" }}>
              {fieldCoord.dbm} dBm
            </span>
            <span
              className="hidden md:inline"
              style={{ color: isDark ? "#34D399" : "#0F766E" }}
            >
              AAC · FLAC · ZERO-ADS
            </span>
          </div>
        </div>

        {/* Full-bleed horizontal circuit trace piercing 0vw -> 100vw */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 28"
          preserveAspectRatio="none"
          className="mt-3 h-5 w-full overflow-visible opacity-80"
        >
          <path
            d="M 0 14 L 180 14 L 196 4 L 390 4 L 406 14 L 1030 14 L 1048 24 L 1240 24 L 1258 14 L 1440 14"
            fill="none"
            stroke="var(--app-border)"
            strokeWidth="1.2"
          />
          {/* Resistor zig-zag symbol on left flank */}
          <path
            d="M 520 14 L 530 14 L 535 7 L 543 21 L 551 7 L 559 21 L 567 7 L 573 14 L 585 14"
            fill="none"
            stroke="var(--app-accent)"
            strokeWidth="1.3"
          />
          {/* Capacitor plates on right flank */}
          <line
            x1="876"
            y1="6"
            x2="876"
            y2="22"
            stroke={isDark ? "#34D399" : "#0F766E"}
            strokeWidth="1.6"
          />
          <line
            x1="884"
            y1="6"
            x2="884"
            y2="22"
            stroke={isDark ? "#34D399" : "#0F766E"}
            strokeWidth="1.6"
          />
          <circle cx="196" cy="4" r="3" fill="var(--app-accent)" />
          <circle cx="1048" cy="24" r="3" fill={isDark ? "#34D399" : "#0F766E"} />
        </svg>
      </div>

      {/* =====================================================================
          HERO: MONUMENTAL UNBOUNDED WAVE & CIRCUIT EXPANSE (NO CONTAINERS)
      ===================================================================== */}
      <section className="relative min-h-[78vh] w-full flex flex-col justify-between py-6 sm:py-12">
        {/* Full-bleed continuous carrier waves slicing edge-to-edge behind title */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1600 260"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-56 sm:h-72 w-full opacity-55"
        >
          <path
            d="M 0 130 Q 100 20, 200 130 T 400 130 T 600 130 T 800 130 T 1000 130 T 1200 130 T 1400 130 T 1600 130"
            fill="none"
            stroke="var(--app-accent)"
            strokeWidth="1.5"
          />
          <path
            d="M 0 130 Q 133 220, 266 130 T 532 130 T 798 130 T 1064 130 T 1330 130 T 1600 130"
            fill="none"
            stroke={isDark ? "rgba(52,211,153,0.65)" : "rgba(15,118,110,0.5)"}
            strokeWidth="1.1"
            strokeDasharray="6 6"
          />
          <line
            x1="0"
            y1="130"
            x2="1600"
            y2="130"
            stroke="var(--app-border)"
            strokeWidth="0.9"
          />
        </svg>

        {/* Upper Asymmetric Masthead Cluster (Start Flank: 4vw) */}
        <div className="relative z-10 px-[4vw] lg:px-[5vw]">
          <div
            data-radio-reveal
            data-parallax-speed="-0.04"
            className="relative inline-block max-w-5xl py-4"
          >
            {/* Soft invisible background halo for crisp legibility */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-12 -inset-y-8 -z-10 blur-xl"
              style={haloStyle}
            />

            <div className="flex flex-wrap items-center gap-3 mb-4 font-mono text-xs uppercase tracking-[0.2em]">
              <span style={{ color: "var(--app-accent)" }}>
                {app.index} {"//"} {localized.categoryLabel}
              </span>
              <span style={{ color: "var(--app-muted)" }}>· {app.version}</span>
              <span
                dir="ltr"
                className="font-mono text-[11px]"
                style={{ color: isDark ? "#34D399" : "#0F766E" }}
              >
                [FM / DSP / SHORTWAVE]
              </span>
            </div>

            <h1
              onClick={emitFieldPulse}
              className="font-serif ltr:font-[family-name:var(--font-display-bold)] font-black tracking-tight leading-[0.95] cursor-pointer"
              style={{
                fontSize: "clamp(3.9rem, 10.5vw, 9.2rem)",
                color: "var(--app-ink)",
              }}
            >
              {localized.name}
            </h1>

            <p
              className="mt-5 max-w-2xl text-xl sm:text-2xl font-serif leading-snug"
              style={{ color: "var(--app-accent)" }}
            >
              {localized.tagline}
            </p>
          </div>
        </div>

        {/* Lower Asymmetric Flank: Floating Electronic IC Schematic + Manifesto + Bus Triggers */}
        <div className="relative z-10 mt-10 px-[4vw] lg:px-[6vw] flex flex-col lg:flex-row items-start lg:items-end justify-between gap-12">
          {/* Left/Start Flank: Exposed DSP Microchip & Antenna Dipole Schematic */}
          <div
            data-radio-reveal
            data-parallax-speed="0.03"
            dir="ltr"
            className="relative max-w-md"
          >
            <svg
              viewBox="0 0 360 130"
              className="w-72 sm:w-88 h-auto overflow-visible"
              aria-hidden="true"
            >
              {/* External bus lines leading off-screen */}
              <path
                d="M -60 35 L 95 35 M -60 65 L 95 65 M -60 95 L 95 95"
                stroke="var(--app-border)"
                strokeWidth="1.2"
              />
              <path
                d="M 235 35 L 350 35 L 365 20 M 235 65 L 355 65 M 235 95 L 340 95 L 358 112"
                stroke="var(--app-border)"
                strokeWidth="1.2"
                fill="none"
              />
              {/* IC Chip Package */}
              <rect
                x="95"
                y="18"
                width="140"
                height="94"
                fill={isDark ? "rgba(13,17,23,0.86)" : "rgba(232,227,216,0.9)"}
                stroke="var(--app-accent)"
                strokeWidth="1.4"
              />
              {/* Chip pins top & bottom */}
              {[115, 135, 155, 175, 195, 215].map((px) => (
                <g key={px}>
                  <line
                    x1={px}
                    y1="6"
                    x2={px}
                    y2="18"
                    stroke="var(--app-accent)"
                    strokeWidth="1.6"
                  />
                  <line
                    x1={px}
                    y1="112"
                    x2={px}
                    y2="124"
                    stroke="var(--app-accent)"
                    strokeWidth="1.6"
                  />
                </g>
              ))}
              <circle cx="110" cy="32" r="3" fill="var(--app-accent)" />
              <text
                x="165"
                y="58"
                textAnchor="middle"
                fill="var(--app-ink)"
                fontSize="11"
                fontFamily="monospace"
                fontWeight="bold"
              >
                SHAMS-DSP160
              </text>
              <text
                x="165"
                y="76"
                textAnchor="middle"
                fill="var(--app-muted)"
                fontSize="9"
                fontFamily="monospace"
              >
                AAC · FLAC · LOW-JITTER
              </text>
              <text
                x="165"
                y="94"
                textAnchor="middle"
                fill={isDark ? "#34D399" : "#0F766E"}
                fontSize="8.5"
                fontFamily="monospace"
              >
                32-BIT STREAM CORE
              </text>
              {/* Solder vias */}
              <circle cx="365" cy="20" r="3.5" fill="var(--app-accent)" />
              <circle
                cx="358"
                cy="112"
                r="3.5"
                fill={isDark ? "#34D399" : "#0F766E"}
              />
            </svg>
          </div>

          {/* Right/End Flank: Open-Space Description + Direct Circuit Terminal Actions */}
          <div
            data-radio-reveal
            className="relative max-w-xl lg:text-end"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-10 -inset-y-8 -z-10 blur-xl"
              style={haloStyle}
            />

            <p
              className="text-base sm:text-lg leading-relaxed"
              style={{ color: "var(--app-ink)" }}
            >
              {localized.description}
            </p>

            {/* Open-air PCB terminal triggers (no pill cards) */}
            <div className="mt-7 flex flex-wrap items-center lg:justify-end gap-6">
              {app.downloads.map((dl, idx) => (
                <a
                  key={dl.platform + dl.label}
                  href="#downloads"
                  onClick={emitFieldPulse}
                  data-cursor="magnetic"
                  className="group relative inline-flex items-center gap-3 py-2.5 border-b-2 transition-all"
                  style={{
                    borderColor:
                      idx === 0
                        ? "var(--app-accent)"
                        : isDark
                          ? "#34D399"
                          : "#0F766E",
                    color: "var(--app-ink)",
                  }}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full transition-transform group-hover:scale-125"
                    style={{
                      backgroundColor:
                        idx === 0
                          ? "var(--app-accent)"
                          : isDark
                            ? "#34D399"
                            : "#0F766E",
                      boxShadow:
                        idx === 0
                          ? "0 0 10px var(--app-accent)"
                          : "0 0 10px #10B981",
                    }}
                  />
                  <span className="font-sans text-sm font-bold tracking-wide">
                    {localized.downloadLabels?.[dl.platform] ?? dl.label}
                  </span>
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                    style={{ color: "var(--app-accent)" }}
                  />
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          FULL-BLEED 100vw SIGNAL SCHEMATIC RIBBON (ANTENNA -> FILTER -> WAVE)
      ===================================================================== */}
      <div
        aria-hidden="true"
        dir="ltr"
        className="relative my-10 w-full overflow-hidden py-6"
      >
        <svg
          viewBox="0 0 1600 110"
          preserveAspectRatio="none"
          className="w-full h-24 sm:h-28 overflow-visible"
        >
          {/* Antenna symbol at far left edge */}
          <path
            d="M 28 18 L 48 48 L 68 18 M 48 18 L 48 82 L 220 82 L 245 55 L 430 55"
            fill="none"
            stroke="var(--app-accent)"
            strokeWidth="1.5"
          />
          {/* Inductor coils (L-filter) */}
          <path
            d="M 430 55 C 442 30, 458 30, 470 55 C 482 30, 498 30, 510 55 C 522 30, 538 30, 550 55 L 640 55"
            fill="none"
            stroke={isDark ? "#34D399" : "#0F766E"}
            strokeWidth="1.6"
          />
          {/* High-density FM modulated wave burst */}
          <path
            d="M 640 55 Q 655 15, 670 55 T 700 55 Q 708 5, 716 55 T 732 55 Q 740 8, 748 55 T 764 55 Q 782 22, 800 55 T 836 55 Q 860 28, 884 55 T 932 55 L 1140 55"
            fill="none"
            stroke="var(--app-accent)"
            strokeWidth="1.8"
          />
          {/* Diode + Ground schematic */}
          <polygon
            points="1140,42 1140,68 1166,55"
            fill="none"
            stroke="var(--app-ink)"
            strokeWidth="1.4"
          />
          <line
            x1="1166"
            y1="40"
            x2="1166"
            y2="70"
            stroke="var(--app-ink)"
            strokeWidth="1.6"
          />
          <path
            d="M 1166 55 L 1360 55 L 1385 32 L 1600 32"
            fill="none"
            stroke="var(--app-border)"
            strokeWidth="1.4"
          />
          {/* Ground symbol drop */}
          <line x1="1270" y1="55" x2="1270" y2="82" stroke="var(--app-muted)" strokeWidth="1.2" />
          <line x1="1256" y1="82" x2="1284" y2="82" stroke="var(--app-muted)" strokeWidth="1.4" />
          <line x1="1261" y1="88" x2="1279" y2="88" stroke="var(--app-muted)" strokeWidth="1.4" />
          <line x1="1266" y1="94" x2="1274" y2="94" stroke="var(--app-muted)" strokeWidth="1.4" />

          <text x="80" y="72" fill="var(--app-muted)" fontSize="10" fontFamily="monospace">
            ANTENNA // 75Ω
          </text>
          <text x="450" y="80" fill="var(--app-muted)" fontSize="10" fontFamily="monospace">
            LC-RESONATOR
          </text>
          <text x="720" y="96" fill="var(--app-accent)" fontSize="10" fontFamily="monospace">
            FM CARRIER MODULATION // ZERO-BUFFER-DROP
          </text>
          <text x="1400" y="24" fill="var(--app-muted)" fontSize="10" fontFamily="monospace">
            DIRECT AUDIO OUT
          </text>
        </svg>
      </div>

      {/* =====================================================================
          STAGGERED OPEN-SPACE SIGNAL NODES (4 HIGHLIGHTS ACROSS 100vw, NO CARDS)
      ===================================================================== */}
      <section className="relative w-full py-12 sm:py-20">
        {/* Central / Diagonal SVG Spine Circuit Bus weaving between nodes */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 900"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-50"
        >
          <path
            d="M 140 40 L 140 160 L 280 280 L 960 280 L 1060 390 L 1060 510 L 240 510 L 160 620 L 160 760 L 1020 760 L 1080 860"
            fill="none"
            stroke="var(--app-border)"
            strokeWidth="1.4"
          />
          <circle cx="140" cy="160" r="5" fill="var(--app-accent)" />
          <circle cx="960" cy="280" r="5" fill={isDark ? "#34D399" : "#0F766E"} />
          <circle cx="240" cy="510" r="5" fill="var(--app-accent)" />
          <circle cx="1020" cy="760" r="5" fill={isDark ? "#34D399" : "#0F766E"} />
        </svg>

        <div className="relative z-10 space-y-20 sm:space-y-28 px-[4vw] lg:px-[7vw]">
          {localized.highlights.map((item, idx) => {
            const meta = SCHEMATIC_CALLOUTS[idx % SCHEMATIC_CALLOUTS.length];
            const alignEnd = idx % 2 === 1;
            return (
              <div
                key={item}
                data-parallax-speed={alignEnd ? "-0.025" : "0.025"}
                className={`relative flex flex-col ${
                  alignEnd
                    ? "lg:ms-auto lg:items-end lg:text-end"
                    : "lg:me-auto lg:items-start lg:text-start"
                } max-w-2xl`}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-x-12 -inset-y-8 -z-10 blur-xl"
                  style={haloStyle}
                />

                {/* Circuit Via Node Header */}
                <div
                  dir="ltr"
                  className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.18em] mb-3"
                >
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full"
                    style={{
                      backgroundColor: alignEnd
                        ? isDark
                          ? "#34D399"
                          : "#0F766E"
                        : "var(--app-accent)",
                      boxShadow: alignEnd
                        ? "0 0 12px #10B981"
                        : "0 0 12px var(--app-accent)",
                    }}
                  />
                  <span style={{ color: "var(--app-accent)" }}>0{idx + 1}</span>
                  <span style={{ color: "var(--app-muted)" }}>{meta.code}</span>
                  <span
                    className="hidden sm:inline"
                    style={{ color: isDark ? "#34D399" : "#0F766E" }}
                  >
                    [{meta.part}]
                  </span>
                </div>

                {/* Unbounded Editorial Feature Statement */}
                <h2
                  className="font-serif text-2xl sm:text-4xl font-bold leading-snug"
                  style={{ color: "var(--app-ink)" }}
                >
                  {item}
                </h2>

                {/* Edge-bleeding micro waveform under statement */}
                <div className="mt-4 flex items-center gap-3" dir="ltr">
                  <svg
                    viewBox="0 0 180 20"
                    className="h-4 w-36 overflow-visible"
                    aria-hidden="true"
                  >
                    <path
                      d="M 0 10 L 35 10 L 42 3 L 50 17 L 58 3 L 66 17 L 73 10 L 180 10"
                      fill="none"
                      stroke="var(--app-accent)"
                      strokeWidth="1.3"
                    />
                    <circle cx="180" cy="10" r="2.5" fill="var(--app-accent)" />
                  </svg>
                  <span
                    className="font-mono text-[10px] tracking-[0.16em]"
                    style={{ color: "var(--app-muted)" }}
                  >
                    {meta.freq}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          MONUMENTAL OPEN-AIR TELEMETRY NUMERALS (BENCHMARKS IN FREE SPACE)
      ===================================================================== */}
      <section className="relative w-full py-16 sm:py-24 px-[4vw] lg:px-[6vw]">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-14 lg:gap-10 items-center">
          {benchmarks.map((b, idx) => (
            <div
              key={b.label}
              onClick={emitFieldPulse}
              className="relative flex flex-col items-start md:items-center md:text-center cursor-pointer group"
            >
              {/* Concentric electromagnetic resonance rings behind numeral */}
              <svg
                aria-hidden="true"
                viewBox="0 0 220 220"
                className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-52 w-52 opacity-30 transition-transform duration-500 group-hover:scale-110"
              >
                <circle
                  cx="110"
                  cy="110"
                  r="96"
                  fill="none"
                  stroke="var(--app-border)"
                  strokeDasharray="4 6"
                />
                <circle
                  cx="110"
                  cy="110"
                  r="64"
                  fill="none"
                  stroke={idx === 1 ? "#10B981" : "var(--app-accent)"}
                  strokeWidth="1"
                />
                <line
                  x1="0"
                  y1="110"
                  x2="220"
                  y2="110"
                  stroke="var(--app-border)"
                  strokeWidth="0.8"
                />
                <line
                  x1="110"
                  y1="0"
                  x2="110"
                  y2="220"
                  stroke="var(--app-border)"
                  strokeWidth="0.8"
                />
              </svg>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-8 -z-10 blur-xl"
                style={haloStyle}
              />

              <span
                className="font-mono text-xs uppercase tracking-[0.2em] mb-2"
                style={{ color: "var(--app-muted)" }}
              >
                0{idx + 1} · {b.label}
              </span>

              <div
                className="font-serif ltr:font-[family-name:var(--font-display-bold)] font-black leading-none tracking-tight"
                style={{
                  fontSize: "clamp(3.2rem, 6.4vw, 5.8rem)",
                  color: "var(--app-accent)",
                }}
              >
                {b.value}
              </div>

              {b.unit && (
                <span
                  className="mt-2 font-sans text-sm font-semibold tracking-wide"
                  style={{ color: "var(--app-ink)" }}
                >
                  {b.unit}
                </span>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* =====================================================================
          TERMINAL SIGNAL CONVERGENCE NEXUS — DIRECT SIGNED BINARIES (#downloads)
      ===================================================================== */}
      <section
        id="downloads"
        className="relative w-full pt-14 pb-20 px-[4vw] lg:px-[6vw]"
      >
        {/* Left & Right 100vw PCB multi-lane traces converging into download nexus */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1600 70"
          preserveAspectRatio="none"
          className="w-full h-14 overflow-visible mb-8 opacity-75"
        >
          <path
            d="M 0 12 L 420 12 L 460 52 L 1140 52 L 1180 12 L 1600 12"
            fill="none"
            stroke="var(--app-accent)"
            strokeWidth="1.5"
          />
          <path
            d="M 0 32 L 390 32 L 430 64 L 1170 64 L 1210 32 L 1600 32"
            fill="none"
            stroke={isDark ? "#34D399" : "#0F766E"}
            strokeWidth="1.1"
            strokeDasharray="5 5"
          />
          <circle cx="460" cy="52" r="4" fill="var(--app-accent)" />
          <circle
            cx="1140"
            cy="52"
            r="4"
            fill={isDark ? "#34D399" : "#0F766E"}
          />
        </svg>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-12">
          <div className="relative max-w-2xl">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-10 -z-10 blur-xl"
              style={haloStyle}
            />

            <div
              dir="ltr"
              className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] mb-3"
            >
              <span style={{ color: "var(--app-accent)" }}>
                TX_TERMINAL // {app.version}
              </span>
              <span style={{ color: "var(--app-muted)" }}>· {app.size}</span>
              <span style={{ color: isDark ? "#34D399" : "#0F766E" }}>
                · SHA-256 SIGNED
              </span>
            </div>

            <h2
              className="font-serif text-4xl sm:text-6xl font-black leading-tight"
              style={{ color: "var(--app-ink)" }}
            >
              {isAr
                ? "استقبل الإشارة مباشرة على جهازك."
                : "Receive the signal directly."}
            </h2>

            <p
              className="mt-4 inline-flex items-center gap-2.5 text-sm"
              style={{ color: "var(--app-muted)" }}
            >
              <ShieldCheck
                className="h-4 w-4 shrink-0"
                style={{ color: "var(--app-accent)" }}
              />
              <span>
                {localized.requirements} — {latestRelease.notes}
              </span>
            </p>
          </div>

          {/* Open-Air Hardware Bus Extraction Terminals */}
          <div className="flex flex-wrap items-center gap-8 sm:gap-12">
            {app.downloads.map((dl, idx) => (
              <a
                key={dl.platform + dl.filename}
                href={dl.url}
                download
                onClick={emitFieldPulse}
                data-cursor="magnetic"
                className="group relative flex flex-col gap-1.5 pb-3 border-b-2 transition-transform hover:-translate-y-1"
                style={{
                  borderColor:
                    idx === 0
                      ? "var(--app-accent)"
                      : isDark
                        ? "#34D399"
                        : "#0F766E",
                }}
              >
                <span
                  dir="ltr"
                  className="font-mono text-[10px] uppercase tracking-[0.18em]"
                  style={{ color: "var(--app-muted)" }}
                >
                  BUS_0{idx + 1} {"//"} {dl.filename}
                </span>
                <span className="inline-flex items-center gap-3 text-xl sm:text-2xl font-serif font-bold">
                  <span style={{ color: "var(--app-ink)" }}>
                    {localized.downloadLabels?.[dl.platform] ?? dl.label}
                  </span>
                  <Download
                    className="h-5 w-5 transition-transform group-hover:translate-y-0.5"
                    style={{
                      color:
                        idx === 0
                          ? "var(--app-accent)"
                          : isDark
                            ? "#34D399"
                            : "#0F766E",
                    }}
                  />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
