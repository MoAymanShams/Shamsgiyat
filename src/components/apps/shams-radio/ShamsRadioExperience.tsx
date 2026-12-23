"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { LocalizedLink as Link } from "@/components/LocalizedLink";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Download,
  ShieldCheck,
} from "lucide-react";
import { getLocalizedApp, type AppRelease } from "@/data/apps";
import { useLanguage } from "@/components/LanguageProvider";
import { useStudioTheme } from "@/components/ThemeProvider";
import { usePerformance } from "@/components/PerformanceProvider";
import { copyToClipboard } from "@/lib/clipboard";
import { announce } from "@/lib/announce";
import {
  type DetectedPlatform,
  getClientPlatform,
  isPreferredDownloadPlatform,
} from "@/lib/platform";
import { FrequencyRail } from "./FrequencyRail";
import {
  AUDIO_PIPELINE_STAGES,
  BROADCAST_REALMS,
  CHECKSUM_PREVIEW,
  FREQUENCY_CHAPTERS,
  IC_PINOUT_SPECS,
  MANIFESTO_PILLARS,
  MEMORY_FOOTPRINT,
  PLATFORM_SPECS,
  RADIO_FAQS,
  RELEASE_TAGS,
  SIGNAL_PURITY_COMPARE,
} from "./shamsRadioContent";

gsap.registerPlugin(ScrollTrigger);

interface ShamsRadioExperienceProps {
  app: AppRelease;
}

const SCHEMATIC_CALLOUTS = [
  { code: "NODE_A1 // RF-FRONTEND", part: "L1 10.7MHz · C1 47pF", freq: "88.0 — 94.5 MHz" },
  { code: "NODE_B2 // PLL-SYNTH", part: "XTAL 19.0kHz · R2 4.7kΩ", freq: "94.6 — 99.8 MHz" },
  { code: "NODE_C3 // DSP-BUFFER", part: "FIFO 64KB · ZERO-JITTER", freq: "99.9 — 104.2 MHz" },
  { code: "NODE_D4 // DAC-STAGE", part: "BALANCED 24-BIT · GND ⏚", freq: "104.3 — 108.0 MHz" },
];

const SCRAMBLE_GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/%";
const emptySubscribe = () => () => {};

function runSignalLockScramble(el: HTMLElement, targetText: string) {
  const durationMs = 360;
  const start = performance.now();

  const step = (now: number) => {
    const progress = Math.min(1, (now - start) / durationMs);
    const lockedCount = Math.floor(progress * targetText.length);
    let out = "";
    for (let i = 0; i < targetText.length; i++) {
      const ch = targetText[i];
      if (i < lockedCount || ch === " " || ch === "/" || ch === "-" || ch === ".") {
        out += ch;
      } else {
        out += SCRAMBLE_GLYPHS[Math.floor(Math.random() * SCRAMBLE_GLYPHS.length)];
      }
    }
    el.textContent = out;
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = targetText;
  };

  requestAnimationFrame(step);
}

function DiagonalPcbSeam({
  topColor,
  bottomColor,
  accentColor,
}: {
  topColor: string;
  bottomColor: string;
  accentColor: string;
}) {
  return (
    <div
      aria-hidden="true"
      className="relative z-20 w-full overflow-hidden leading-none"
      style={{ backgroundColor: bottomColor }}
    >
      <svg
        viewBox="0 0 1440 44"
        preserveAspectRatio="none"
        className="block w-full h-9 sm:h-11"
      >
        <polygon points="0,0 1440,0 1440,12 1080,44 0,44" fill={topColor} />
        <path
          d="M 0 43 L 1080 43 L 1440 11"
          fill="none"
          stroke={accentColor}
          strokeWidth="1.5"
          opacity="0.7"
        />
      </svg>
    </div>
  );
}

export function ShamsRadioExperience({ app }: ShamsRadioExperienceProps) {
  const { lang, t } = useLanguage();
  const { theme } = useStudioTheme();
  const { mode } = usePerformance();
  const isAr = lang === "ar";
  const isDark = theme === "dusk";
  const isMinimal = mode === "minimal";
  const isFull = mode === "full";
  const localized = getLocalizedApp(app, lang);
  const detectedPlatform = useSyncExternalStore<DetectedPlatform>(
    emptySubscribe,
    getClientPlatform,
    () => "other"
  );

  const rootRef = useRef<HTMLDivElement>(null);
  const pipelineSectionRef = useRef<HTMLElement>(null);
  const pipelineTrackRef = useRef<HTMLDivElement>(null);
  const pipelineBarRef = useRef<HTMLDivElement>(null);

  const [chipHovered, setChipHovered] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [copiedHash, setCopiedHash] = useState<"android" | "windows" | null>(null);
  const [activeChapterId, setActiveChapterId] = useState<string>("ch-hero");
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [fieldCoord, setFieldCoord] = useState({ mhz: "88.00", phase: "+042°", dbm: "-38" });

  const benchmarks = localized.benchmarks ?? app.benchmarks ?? [];
  const latestRelease = localized.changelog[0] ?? app.changelog[0];
  const activeChapter =
    FREQUENCY_CHAPTERS.find((c) => c.id === activeChapterId) ?? FREQUENCY_CHAPTERS[0];

  // Track active chapter via IntersectionObserver (works in full, balanced & minimal)
  useEffect(() => {
    const sections = FREQUENCY_CHAPTERS.map((c) => document.getElementById(c.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (sections.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveChapterId(visible[0].target.id);
        }
      },
      { rootMargin: "-25% 0px -45% 0px", threshold: [0.1, 0.35, 0.6] }
    );

    sections.forEach((sec) => io.observe(sec));
    return () => io.disconnect();
  }, []);

  // Scroll progress sync for FrequencyRail & Header Telemetry (#1)
  useEffect(() => {
    if (isMinimal) return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        const maxScroll = Math.max(
          1,
          document.documentElement.scrollHeight - window.innerHeight
        );
        const pct = Math.min(1, Math.max(0, window.scrollY / maxScroll));
        setScrollProgress(pct);
      });
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, [isMinimal]);

  // Live cursor-reactive RF field coordinates (skip in minimal)
  useEffect(() => {
    if (isMinimal) return;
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
  }, [isMinimal]);

  // 8-Chapter GSAP ScrollTrigger Choreography
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reducedMotion =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      mode === "minimal" ||
      mode === "pending";
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      // CHAPTER 1: Hero Mask-Reveal
      gsap.fromTo(
        "[data-hero-mask]",
        { clipPath: "inset(100% 0% -20% 0%)", y: 24, opacity: 0 },
        {
          clipPath: "inset(0% 0% -20% 0%)",
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.09,
          ease: "power3.out",
          clearProps: "clipPath",
        }
      );
      gsap.fromTo(
        "[data-hero-wave]",
        { scaleX: 0.35, opacity: 0 },
        { scaleX: 1, opacity: 0.55, duration: 1.1, ease: "power2.out" }
      );
      gsap.fromTo(
        "[data-radio-reveal]",
        { y: 26, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, stagger: 0.1, delay: 0.15, ease: "power3.out" }
      );

      const xrayDie = root.querySelector<SVGGElement>("[data-xray-die]");
      if (xrayDie) {
        gsap.to(xrayDie, {
          opacity: 0.92,
          scrollTrigger: { trigger: "[data-chip-section]", start: "top 75%", end: "bottom 35%", scrub: 0.6 },
        });
      }

      const setupScrollDraw = (selector: string, triggerSelector: string, scrubVal = 0.8) => {
        const paths = gsap.utils.toArray<SVGGeometryElement>(selector, root);
        paths.forEach((path) => {
          if (typeof path.getTotalLength !== "function") return;
          const len = path.getTotalLength();
          if (!len || !Number.isFinite(len)) return;
          gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
          gsap.to(path, {
            strokeDashoffset: 0,
            ease: "none",
            scrollTrigger: { trigger: triggerSelector, start: "top 85%", end: "bottom 42%", scrub: scrubVal },
          });
        });
      };

      setupScrollDraw("[data-scroll-draw='lc']", "[data-act='lc-ribbon']", 0.8);
      setupScrollDraw("[data-scroll-draw='spine']", "[data-act='nodes']", 0.7);
      setupScrollDraw("[data-scroll-draw='seal']", "[data-act='seal']", 0.8);
      setupScrollDraw("[data-scroll-draw='converge']", "#downloads", 0.7);

      // CHAPTER 2: Manifesto Curtain + Scroll-Drawn Underlines (#6)
      const curtain = root.querySelector<HTMLElement>("[data-wave-curtain]");
      if (curtain) {
        gsap.fromTo(
          curtain,
          { clipPath: "inset(0% 5% 0% 5%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            ease: "none",
            scrollTrigger: { trigger: curtain, start: "top 90%", end: "top 32%", scrub: 0.6 },
          }
        );
      }

      gsap.utils.toArray<HTMLElement>("[data-scroll-underline]", root).forEach((el) => {
        gsap.fromTo(
          el,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.7,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 86%", once: true },
          }
        );
      });

      // CHAPTER 3: Pinned Horizontal 5-Stage Audio Pipeline (Desktop >= 768px)
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px)", () => {
        const section = pipelineSectionRef.current;
        const track = pipelineTrackRef.current;
        const bar = pipelineBarRef.current;
        if (!section || !track) return;

        const getShift = () => {
          const dist = Math.max(0, track.scrollWidth - section.clientWidth);
          return isAr ? dist : -dist;
        };

        gsap.to(track, {
          x: getShift,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
            end: () => `+=${Math.max(800, track.scrollWidth - section.clientWidth)}`,
            onUpdate: (self) => {
              if (bar) bar.style.transform = `scaleX(${Math.max(0.05, self.progress)})`;
            },
          },
        });

        // CHAPTER 4B: Counter-Drift Broadcast Realms
        gsap.to("[data-drift='a']", {
          x: isAr ? -42 : 42,
          ease: "none",
          scrollTrigger: { trigger: "[data-act='realms']", start: "top 90%", end: "bottom 15%", scrub: 0.8 },
        });
        gsap.to("[data-drift='b']", {
          x: isAr ? 42 : -42,
          ease: "none",
          scrollTrigger: { trigger: "[data-act='realms']", start: "top 90%", end: "bottom 15%", scrub: 0.8 },
        });
      });

      // CHAPTER 4A: Signal Nodes + ASCII Signal-Lock Scramble
      gsap.utils.toArray<HTMLElement>("[data-node-card]", root).forEach((card, idx) => {
        const alignEnd = idx % 2 === 1;
        const xDir = isAr ? (alignEnd ? -40 : 40) : alignEnd ? 40 : -40;
        gsap.fromTo(
          card,
          { x: xDir, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.72,
            ease: "power3.out",
            scrollTrigger: {
              trigger: card,
              start: "top 85%",
              once: true,
              onEnter: () => {
                card.querySelectorAll<HTMLElement>("[data-signal-lock]").forEach((el) => {
                  const orig = el.dataset.signalLock || el.textContent || "";
                  if (orig) runSignalLockScramble(el, orig);
                });
              },
            },
          }
        );
      });

      // CHAPTER 6: Split-Wipe Signal Purity Comparison
      const wipeLayer = root.querySelector<HTMLElement>("[data-purity-wipe]");
      if (wipeLayer) {
        gsap.fromTo(
          wipeLayer,
          { clipPath: isAr ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            ease: "none",
            scrollTrigger: {
              trigger: "#ch-purity",
              start: "top 65%",
              end: "center 35%",
              scrub: 0.7,
            },
          }
        );
      }

      // CHAPTER 7: Arc Gauges (#2) + Count-Up Numerals
      gsap.utils.toArray<SVGCircleElement>("[data-arc-gauge]", root).forEach((circle) => {
        const r = parseFloat(circle.getAttribute("r") || "82");
        const circ = 2 * Math.PI * r;
        gsap.set(circle, { strokeDasharray: circ, strokeDashoffset: circ });
        gsap.to(circle, {
          strokeDashoffset: circ * 0.16,
          ease: "none",
          scrollTrigger: { trigger: "#ch-benchmarks", start: "top 85%", end: "center 40%", scrub: 0.8 },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-count-value]", root).forEach((el) => {
        const raw = el.dataset.countValue || el.textContent || "";
        const match = raw.match(/^([^0-9]*)([0-9]+)(.*)$/);
        if (!match) return;
        const [, prefix, numStr, suffix] = match;
        const target = parseInt(numStr, 10);
        const state = { val: 0 };
        gsap.to(state, {
          val: target,
          duration: 1.05,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
          onUpdate: () => {
            el.textContent = `${prefix}${Math.round(state.val)}${suffix}`;
          },
        });
      });
    }, root);

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [isAr, theme, mode]);

  // Multi-stop high-contrast scrim (no visible box/border, crisp text over WebGL)
  const haloStyle: React.CSSProperties = {
    background: isDark
      ? "radial-gradient(ellipse at center, rgba(9,11,15,0.92) 22%, rgba(9,11,15,0.62) 56%, transparent 82%)"
      : "radial-gradient(ellipse at center, rgba(237,233,223,0.94) 26%, rgba(237,233,223,0.68) 60%, transparent 85%)",
  };

  // Drafting Vellum dot texture on solid bands in Daylight mode (#10)
  const vellumPattern: React.CSSProperties = isDark
    ? {}
    : {
        backgroundImage: "radial-gradient(rgba(20,23,28,0.08) 1px, transparent 1px)",
        backgroundSize: "14px 14px",
      };

  const emitFieldPulse = (e: React.MouseEvent) => {
    if (isMinimal) return;
    window.dispatchEvent(
      new CustomEvent("shams:radio-pulse", { detail: { x: e.clientX, y: e.clientY } })
    );
  };

  const handleCopyChecksum = async (kind: "android" | "windows") => {
    const hash = CHECKSUM_PREVIEW[kind];
    const ok = await copyToClipboard(hash);
    if (!ok) return;
    setCopiedHash(kind);
    announce(isAr ? "تم نسخ بصمة التحقق SHA-256" : "SHA-256 checksum copied");
    window.setTimeout(() => setCopiedHash((prev) => (prev === kind ? null : prev)), 1800);
  };

  const accentHex = isDark ? "#FF5A1F" : "#B83209";
  const emeraldHex = isDark ? "#34D399" : "#0B5E56";

  return (
    <div ref={rootRef} className="relative w-full overflow-x-clip">
      {/* Adaptive Vertical Frequency Rail (#12 + #13) */}
      <FrequencyRail
        activeId={activeChapterId}
        scrollProgress={scrollProgress}
        isDark={isDark}
      />

      {/* =====================================================================
          PERIPHERAL TELEMETRY WIRE (#1 Scroll Sync + #13 Quick-Jump)
      ===================================================================== */}
      <div className="relative w-full px-[3.5vw] pt-2 pb-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-5">
            <Link
              href="/#apps"
              data-cursor="magnetic"
              className="group inline-flex items-center gap-2.5 text-xs font-mono uppercase tracking-[0.16em] hover:opacity-80"
              style={{ color: "var(--app-ink)" }}
            >
              <span
                className="inline-flex h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: accentHex }}
              />
              <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
              <span>{t.apps.all}</span>
            </Link>

            <a
              href="#downloads"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-mono underline underline-offset-4 hover:opacity-80"
              style={{ color: accentHex }}
            >
              <Download className="h-3.5 w-3.5" />
              <span>{isAr ? "انتقال مباشر للتحميل" : "Jump to downloads"}</span>
            </a>
          </div>

          <div
            dir="ltr"
            className="flex flex-wrap items-center gap-4 font-mono text-[11px] tracking-[0.14em] uppercase"
          >
            <span style={{ color: accentHex }}>
              ● CH-{activeChapter.code} · {activeChapter.freq} MHz
            </span>
            {!isMinimal && (
              <>
                <span className="hidden md:inline" style={{ color: "var(--app-muted)" }}>
                  λ {fieldCoord.mhz}
                </span>
                <span className="hidden md:inline" style={{ color: "var(--app-muted)" }}>
                  φ {fieldCoord.phase}
                </span>
                <span className="hidden lg:inline" style={{ color: "var(--app-muted)" }}>
                  {fieldCoord.dbm} dBm
                </span>
              </>
            )}
            <span className="hidden sm:inline" style={{ color: emeraldHex }}>
              AAC · FLAC · ZERO-ADS
            </span>
          </div>
        </div>
      </div>

      {/* =====================================================================
          CHAPTER 1: OPEN WEBGL HERO + DEPTH HORIZON GRID (#11) + X-RAY CHIP
      ===================================================================== */}
      <section
        id="ch-hero"
        className="relative min-h-[78vh] w-full flex flex-col justify-between py-6 sm:py-12"
      >
        {/* Subtle Depth Horizon Gridlines (#11 — full mode only) */}
        {isFull && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-44 opacity-[0.14]"
            style={{
              backgroundImage: `linear-gradient(to right, ${accentHex} 1px, transparent 1px), linear-gradient(to top, ${accentHex} 1px, transparent 1px)`,
              backgroundSize: "56px 28px",
              maskImage: "linear-gradient(to top, black, transparent)",
              WebkitMaskImage: "linear-gradient(to top, black, transparent)",
            }}
          />
        )}

        <svg
          data-hero-wave
          aria-hidden="true"
          viewBox="0 0 1600 260"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-56 sm:h-72 w-full opacity-45"
        >
          <path
            d="M 0 130 Q 100 20, 200 130 T 400 130 T 600 130 T 800 130 T 1000 130 T 1200 130 T 1400 130 T 1600 130"
            fill="none"
            stroke={accentHex}
            strokeWidth="1.5"
          />
          <path
            d="M 0 130 Q 133 220, 266 130 T 532 130 T 798 130 T 1064 130 T 1330 130 T 1600 130"
            fill="none"
            stroke={emeraldHex}
            strokeWidth="1.1"
            strokeDasharray="6 6"
            opacity="0.6"
          />
        </svg>

        <div className="relative z-10 px-[4vw] lg:px-[5vw]">
          <div className={`relative inline-block max-w-5xl py-4 ${isFull ? "backdrop-blur-[2px]" : ""}`}>
            <div aria-hidden="true" className="pointer-events-none absolute -inset-x-12 -inset-y-8 -z-10 blur-xl" style={haloStyle} />

            <div data-hero-mask className="flex flex-wrap items-center gap-3 mb-4 font-mono text-xs uppercase tracking-[0.2em]">
              <span style={{ color: accentHex }}>
                {app.index} {"//"} {localized.categoryLabel}
              </span>
              <span style={{ color: "var(--app-muted)" }}>· {app.version}</span>
              <span dir="ltr" className="font-mono text-[11px]" style={{ color: emeraldHex }}>
                [FM / DSP / SHORTWAVE]
              </span>
            </div>

            <h1
              data-hero-mask
              onClick={emitFieldPulse}
              className="font-serif ltr:font-[family-name:var(--font-display-bold)] font-black tracking-tight leading-[1.22] pb-3 cursor-pointer"
              style={{ fontSize: "clamp(3.9rem, 10.5vw, 9.2rem)", color: "var(--app-ink)" }}
            >
              {localized.name}
            </h1>

            <p data-hero-mask className="mt-5 max-w-2xl text-xl sm:text-2xl font-serif leading-snug" style={{ color: accentHex }}>
              {localized.tagline}
            </p>
          </div>
        </div>

        <div
          data-chip-section
          className="relative z-10 mt-10 px-[4vw] lg:px-[6vw] xl:pe-44 flex flex-col lg:flex-row items-start lg:items-end justify-between gap-12"
        >
          {/* Exposed X-Ray SHAMS-DSP160 Microchip */}
          <div
            data-radio-reveal
            dir="ltr"
            onMouseEnter={() => setChipHovered(true)}
            onMouseLeave={() => setChipHovered(false)}
            onClick={emitFieldPulse}
            className="relative max-w-md cursor-pointer"
          >
            <svg viewBox="0 0 360 136" className="w-72 sm:w-88 h-auto overflow-visible" aria-hidden="true">
              <path d="M -60 35 L 95 35 M -60 65 L 95 65 M -60 95 L 95 95" stroke="var(--app-border)" strokeWidth="1.2" />
              <path d="M 235 35 L 350 35 L 365 20 M 235 65 L 355 65 M 235 95 L 340 95 L 358 112" stroke="var(--app-border)" strokeWidth="1.2" fill="none" />
              <rect
                x="95"
                y="18"
                width="140"
                height="94"
                fill={isDark ? "rgba(13,17,23,0.92)" : "rgba(232,227,216,0.95)"}
                stroke={accentHex}
                strokeWidth="1.5"
              />
              <g data-xray-die style={{ opacity: chipHovered ? 1 : 0.16, transition: "opacity 0.35s ease" }}>
                <rect x="108" y="28" width="114" height="74" fill="none" stroke={emeraldHex} strokeDasharray="3 3" opacity="0.55" />
                <path d="M 114 42 L 146 42 L 154 50 L 182 50 M 114 88 L 140 88 L 150 78 L 216 78" fill="none" stroke={accentHex} strokeWidth="0.9" opacity="0.7" />
              </g>
              {[115, 135, 155, 175, 195, 215].map((px) => (
                <g key={px}>
                  <line x1={px} y1="6" x2={px} y2="18" stroke={accentHex} strokeWidth={chipHovered ? "2.1" : "1.6"} />
                  <line x1={px} y1="112" x2={px} y2="124" stroke={accentHex} strokeWidth={chipHovered ? "2.1" : "1.6"} />
                </g>
              ))}
              <circle cx="110" cy="32" r="3" fill={accentHex} />
              <text x="165" y="58" textAnchor="middle" fill="var(--app-ink)" fontSize="11" fontFamily="monospace" fontWeight="bold">SHAMS-DSP160</text>
              <text x="165" y="76" textAnchor="middle" fill="var(--app-muted)" fontSize="9" fontFamily="monospace">AAC · FLAC · LOW-JITTER</text>
              <text x="165" y="94" textAnchor="middle" fill={emeraldHex} fontSize="8.5" fontFamily="monospace">
                {chipHovered ? "X-RAY DIE // ACTIVE" : "32-BIT STREAM CORE"}
              </text>
            </svg>
          </div>

          <div data-radio-reveal className={`relative max-w-xl lg:text-end ${isFull ? "backdrop-blur-[2px]" : ""}`}>
            <div aria-hidden="true" className="pointer-events-none absolute -inset-x-10 -inset-y-8 -z-10 blur-xl" style={haloStyle} />
            <p className="text-base sm:text-lg leading-relaxed" style={{ color: "var(--app-ink)" }}>
              {localized.description}
            </p>
            <div className="mt-7 flex flex-wrap items-center lg:justify-end gap-6">
              {app.downloads.map((dl, idx) => (
                <a
                  key={dl.platform + dl.label}
                  href="#downloads"
                  onClick={emitFieldPulse}
                  className="group relative inline-flex items-center gap-3 py-2.5 border-b-2"
                  style={{ borderColor: idx === 0 ? accentHex : emeraldHex, color: "var(--app-ink)" }}
                >
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: idx === 0 ? accentHex : emeraldHex }} />
                  <span className="font-sans text-sm font-bold tracking-wide">
                    {localized.downloadLabels?.[dl.platform] ?? dl.label}
                  </span>
                  <ArrowUpRight className="h-4 w-4" style={{ color: accentHex }} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Scroll-Drawn LC-Resonator Ribbon */}
      <div data-act="lc-ribbon" aria-hidden="true" dir="ltr" className="relative my-8 w-full overflow-hidden py-4">
        <svg viewBox="0 0 1600 100" preserveAspectRatio="none" className="w-full h-20 sm:h-24 overflow-visible">
          <path data-scroll-draw="lc" d="M 28 18 L 48 48 L 68 18 M 48 18 L 48 82 L 220 82 L 245 55 L 430 55" fill="none" stroke={accentHex} strokeWidth="1.6" />
          <path data-scroll-draw="lc" d="M 430 55 C 442 30, 458 30, 470 55 C 482 30, 498 30, 510 55 C 522 30, 538 30, 550 55 L 640 55" fill="none" stroke={emeraldHex} strokeWidth="1.6" />
          <path data-scroll-draw="lc" d="M 640 55 Q 655 15, 670 55 T 700 55 Q 708 5, 716 55 T 732 55 Q 740 8, 748 55 T 764 55 Q 782 22, 800 55 T 836 55 Q 860 28, 884 55 T 932 55 L 1140 55" fill="none" stroke={accentHex} strokeWidth="1.8" />
          <path data-scroll-draw="lc" d="M 1140 55 L 1360 55 L 1385 32 L 1600 32" fill="none" stroke="var(--app-border)" strokeWidth="1.4" />
        </svg>
      </div>

      {/* =====================================================================
          CHAPTER 2: 45° SEAM (#5) -> SOLID MANIFESTO CURTAIN (#6 + #10)
      ===================================================================== */}
      <DiagonalPcbSeam
        topColor="transparent"
        bottomColor={isDark ? "#FF5A1F" : "#14171C"}
        accentColor={isDark ? "#090B0F" : "#FF5A1F"}
      />
      <section
        id="ch-manifesto"
        data-wave-curtain
        className="relative z-20 w-full py-20 sm:py-28 px-[4vw] lg:px-[6vw] xl:pe-44"
        style={{
          backgroundColor: isDark ? "#FF5A1F" : "#14171C",
          color: isDark ? "#090B0F" : "#EDE9DF",
          ...vellumPattern,
        }}
      >
        <div
          dir="ltr"
          className="border-y py-3 mb-14 overflow-hidden font-mono text-xs uppercase tracking-[0.22em]"
          style={{ borderColor: isDark ? "rgba(9,11,15,0.22)" : "rgba(237,233,223,0.22)" }}
        >
          <div className="flex items-center justify-between gap-8 whitespace-nowrap">
            <span>● BROADCAST MANIFESTO</span>
            <span>ZERO ADS · ZERO TRACKERS</span>
            <span>DIRECT ORIGIN HTTPS/HLS</span>
            <span>320 KBPS · AAC / FLAC</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end mb-16">
          <div className="lg:col-span-7">
            <span className="block font-mono text-xs uppercase tracking-[0.2em] opacity-85 mb-3">
              02 {"//"} {isAr ? "البيان الإذاعي" : "BROADCAST MANIFESTO"}
            </span>
            <h2 className="font-serif text-4xl sm:text-6xl font-black leading-[1.06]">
              {isAr
                ? "الراديو الحقيقي لا يحتاج ضجيجاً ولا خوارزميات."
                : "True radio needs no algorithms, trackers, or noise."}
            </h2>
          </div>
          <p className="lg:col-span-5 text-base sm:text-lg leading-relaxed opacity-92">
            {isAr
              ? "صُمم راديو شمس ليعيد للإذاعة هيبتها وهدوءها: تفتح التطبيق فتصلك الإشارة مباشرة من مصدرها، دون وسطاء، دون إعلانات تقطع التلاوة، وبأقل استهلاك لموارد جهازك."
              : "Shams Radio restores the calm craft of live radio: open the receiver and lock straight onto the official broadcast origin—zero middlemen, zero ad-injection, minimal footprint."}
          </p>
        </div>

        <div
          className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-10 border-t"
          style={{ borderColor: isDark ? "rgba(9,11,15,0.24)" : "rgba(237,233,223,0.22)" }}
        >
          {MANIFESTO_PILLARS.map((pillar) => (
            <div key={pillar.code} className="space-y-3">
              <span dir="ltr" className="block font-mono text-[11px] uppercase tracking-[0.18em] opacity-80">
                {pillar.code}
              </span>
              <h3 className="font-serif text-2xl font-bold inline-block relative pb-1.5">
                {isAr ? pillar.titleAr : pillar.titleEn}
                {/* Scroll-Drawn Editorial Underline (#6) */}
                <span
                  data-scroll-underline
                  aria-hidden="true"
                  className="block absolute inset-x-0 bottom-0 h-[2px] origin-left rtl:origin-right"
                  style={{ backgroundColor: isDark ? "#090B0F" : "#FF5A1F" }}
                />
              </h3>
              <p className="text-sm leading-relaxed opacity-90">
                {isAr ? pillar.bodyAr : pillar.bodyEn}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* =====================================================================
          CHAPTER 3: PINNED HORIZONTAL 5-STAGE AUDIO PIPELINE
      ===================================================================== */}
      <section
        id="ch-pipeline"
        ref={pipelineSectionRef}
        data-act="horizontal-pipeline"
        className="relative z-20 w-full overflow-hidden border-b py-16 md:py-0 md:min-h-screen flex flex-col justify-center"
        style={{
          backgroundColor: isDark ? "#0C0F14" : "#E4DFD4",
          borderColor: "var(--app-border)",
          ...vellumPattern,
        }}
      >
        <div className="px-[4vw] lg:px-[6vw] xl:pe-44 mb-8 md:mb-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span dir="ltr" className="block font-mono text-xs uppercase tracking-[0.2em] mb-2" style={{ color: accentHex }}>
              03 {"//"} SIGNAL PIPELINE ARCHITECTURE
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-black" style={{ color: "var(--app-ink)" }}>
              {isAr ? "رحلة الإشارة الصوتية — خطوة بخطوة" : "Inside the Audio Signal Pipeline"}
            </h2>
          </div>
          {!isMinimal && (
            <span className="font-mono text-xs uppercase tracking-[0.18em]" style={{ color: "var(--app-muted)" }}>
              {isAr ? "استمر بالتمرير للانتقال أفقياً ←" : "SCROLL TO GLIDE ACROSS STAGES →"}
            </span>
          )}
        </div>

        {!isMinimal && (
          <div className="px-[4vw] lg:px-[6vw] xl:pe-44 mb-8 hidden md:block">
            <div className="h-[2px] w-full overflow-hidden" style={{ backgroundColor: "var(--app-border)" }}>
              <div
                ref={pipelineBarRef}
                className="h-full w-full origin-left rtl:origin-right"
                style={{ backgroundColor: accentHex, transform: "scaleX(0.05)" }}
              />
            </div>
          </div>
        )}

        <div
          ref={pipelineTrackRef}
          className={
            isMinimal
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 px-[4vw] lg:px-[6vw] xl:pe-44"
              : "flex flex-col md:flex-row gap-6 px-[4vw] lg:px-[6vw] md:w-max"
          }
        >
          {AUDIO_PIPELINE_STAGES.map((stage) => (
            <article
              key={stage.code}
              className={`${
                isMinimal ? "w-full" : "w-full md:w-[440px] lg:w-[500px] shrink-0"
              } border p-7 sm:p-9 flex flex-col justify-between gap-8`}
              style={{ borderColor: "var(--app-border)", backgroundColor: isDark ? "#12161E" : "#EDE9DF" }}
            >
              <div className="space-y-4">
                <div dir="ltr" className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.18em]">
                  <span style={{ color: accentHex }}>{stage.code}</span>
                  <span style={{ color: emeraldHex }}>{stage.spec}</span>
                </div>
                <h3 className="font-serif text-2xl sm:text-3xl font-bold leading-snug" style={{ color: "var(--app-ink)" }}>
                  {isAr ? stage.titleAr : stage.titleEn}
                </h3>
                <p className="text-sm sm:text-base leading-relaxed" style={{ color: "var(--app-muted)" }}>
                  {isAr ? stage.summaryAr : stage.summaryEn}
                </p>
              </div>
              <div className="flex items-center justify-between pt-4 border-t" style={{ borderColor: "var(--app-border)" }}>
                <span className="font-serif text-4xl font-black opacity-30" style={{ color: accentHex }}>
                  {stage.index}
                </span>
                <span className="font-mono text-[10px] uppercase" style={{ color: emeraldHex }}>
                  ACTIVE STAGE
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* =====================================================================
          CHAPTER 4: OPEN WEBGL RETURN — SIGNAL NODES & COUNTER-DRIFT REALMS
      ===================================================================== */}
      <section id="ch-spectrum" data-act="nodes" className="relative w-full py-16 sm:py-24">
        <svg aria-hidden="true" viewBox="0 0 1200 900" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full opacity-45">
          <path
            data-scroll-draw="spine"
            d="M 140 40 L 140 160 L 280 280 L 960 280 L 1060 390 L 1060 510 L 240 510 L 160 620 L 160 760 L 1020 760 L 1080 860"
            fill="none"
            stroke={accentHex}
            strokeWidth="1.5"
          />
        </svg>

        <div className="relative z-10 space-y-20 sm:space-y-24 px-[4vw] lg:px-[7vw] xl:pe-44">
          {localized.highlights.map((item, idx) => {
            const meta = SCHEMATIC_CALLOUTS[idx % SCHEMATIC_CALLOUTS.length];
            const alignEnd = idx % 2 === 1;
            return (
              <div
                key={item}
                data-node-card
                className={`relative flex flex-col ${isFull ? "backdrop-blur-[2px]" : ""} ${
                  alignEnd ? "lg:ms-auto lg:items-end lg:text-end" : "lg:me-auto lg:items-start lg:text-start"
                } max-w-2xl`}
              >
                <div aria-hidden="true" className="pointer-events-none absolute -inset-x-10 -inset-y-6 -z-10 blur-xl" style={haloStyle} />
                <div dir="ltr" className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.18em] mb-3">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: alignEnd ? emeraldHex : accentHex }} />
                  <span style={{ color: accentHex }}>0{idx + 1}</span>
                  <span data-signal-lock={meta.code} style={{ color: "var(--app-muted)" }}>{meta.code}</span>
                </div>
                <h2 className="font-serif text-2xl sm:text-4xl font-bold leading-snug" style={{ color: "var(--app-ink)" }}>
                  {item}
                </h2>
              </div>
            );
          })}
        </div>

        {/* Counter-Drift Curated Broadcast Realms */}
        <div data-act="realms" className="relative z-10 mt-24 px-[4vw] lg:px-[6vw] xl:pe-44">
          <div className="relative mb-12 max-w-2xl">
            <div aria-hidden="true" className="pointer-events-none absolute -inset-8 -z-10 blur-xl" style={haloStyle} />
            <span dir="ltr" className="block font-mono text-xs uppercase tracking-[0.2em] mb-2" style={{ color: accentHex }}>
              04 {"//"} CURATED SPECTRUM
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-black" style={{ color: "var(--app-ink)" }}>
              {isAr ? "عوالم البث المختارة بعناية" : "Four Curated Broadcast Realms"}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-12">
            {BROADCAST_REALMS.map((realm, idx) => (
              <div
                key={realm.index}
                data-drift={idx < 2 ? "a" : "b"}
                className={`relative border-t pt-6 ${isFull ? "backdrop-blur-[2px]" : ""}`}
                style={{ borderColor: "var(--app-border)" }}
              >
                <div aria-hidden="true" className="pointer-events-none absolute -inset-6 -z-10 blur-xl" style={haloStyle} />
                <div dir="ltr" className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.16em] mb-3">
                  <span style={{ color: accentHex }}>BAND {realm.index}</span>
                  <span style={{ color: emeraldHex }}>{realm.band}</span>
                </div>
                <h3 className="font-serif text-2xl sm:text-3xl font-bold mb-2" style={{ color: "var(--app-ink)" }}>
                  {isAr ? realm.titleAr : realm.titleEn}
                </h3>
                <p className="text-sm sm:text-base leading-relaxed" style={{ color: "var(--app-ink)", opacity: 0.85 }}>
                  {isAr ? realm.descAr : realm.descEn}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          CHAPTER 5: SOLID SPEC MATRIX (#3 + #4 + #9 + #7)
      ===================================================================== */}
      <section
        id="ch-specs"
        className="relative z-20 w-full border-y py-20 sm:py-24 px-[4vw] lg:px-[6vw] xl:pe-44"
        style={{
          backgroundColor: "var(--app-surface)",
          borderColor: "var(--app-border)",
          ...vellumPattern,
        }}
      >
        <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
          <div>
            <span dir="ltr" className="block font-mono text-xs uppercase tracking-[0.2em] mb-2" style={{ color: accentHex }}>
              05 {"//"} NATIVE ARCHITECTURE & SPECS
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-black" style={{ color: "var(--app-ink)" }}>
              {isAr ? "مواصفات المنصتين والهندسة الداخلية" : "Platform Specs & Engineering"}
            </h2>
          </div>
          <span className="font-mono text-xs" style={{ color: "var(--app-muted)" }}>
            {app.version} · {app.size}
          </span>
        </div>

        {/* Android vs Windows Matrix */}
        <div className="grid grid-cols-1 lg:grid-cols-2 border mb-12" style={{ borderColor: "var(--app-border)" }}>
          {PLATFORM_SPECS.map((spec, idx) => (
            <div key={spec.platform} className={`p-7 sm:p-9 space-y-5 ${idx === 0 ? "border-b lg:border-b-0 lg:border-e" : ""}`} style={{ borderColor: "var(--app-border)" }}>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <span className="block font-mono text-[11px] uppercase tracking-[0.16em]" style={{ color: accentHex }}>
                    {isAr ? spec.badgeAr : spec.badgeEn}
                  </span>
                  <h3 dir="ltr" className="font-serif text-2xl sm:text-3xl font-bold mt-1" style={{ color: "var(--app-ink)" }}>
                    {spec.platform}
                  </h3>
                </div>
                <span dir="ltr" className="font-mono text-xs px-3 py-1 border" style={{ borderColor: "var(--app-border)", color: emeraldHex }}>
                  {spec.footprint}
                </span>
              </div>
              <ul className="space-y-2 text-sm" style={{ color: "var(--app-muted)" }}>
                {(isAr ? spec.highlightsAr : spec.highlightsEn).map((line) => (
                  <li key={line} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full shrink-0" style={{ backgroundColor: accentHex }} />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Memory Footprint Comparison Bars (#3) + IC Pinout Table (#4) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mb-14">
          <div className="lg:col-span-6 space-y-5">
            <span dir="ltr" className="block font-mono text-xs uppercase tracking-[0.18em]" style={{ color: accentHex }}>
              RAM FOOTPRINT // BENCHMARK
            </span>
            <div className="space-y-4">
              {MEMORY_FOOTPRINT.map((row) => {
                const pct = Math.max(8, Math.round((row.mb / row.maxMb) * 100));
                return (
                  <div key={row.labelEn} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span style={{ color: "var(--app-ink)" }}>{isAr ? row.labelAr : row.labelEn}</span>
                      <span dir="ltr" className="font-mono font-bold" style={{ color: row.highlight ? emeraldHex : "var(--app-muted)" }}>
                        {row.mb} MB
                      </span>
                    </div>
                    <div className="h-2.5 w-full" style={{ backgroundColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(20,23,28,0.1)" }}>
                      <div className="h-full" style={{ width: `${pct}%`, backgroundColor: row.highlight ? accentHex : "var(--app-muted)" }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <span dir="ltr" className="block font-mono text-xs uppercase tracking-[0.18em]" style={{ color: accentHex }}>
              IC PINOUT // CORE SPECS
            </span>
            <div className="border divide-y" style={{ borderColor: "var(--app-border)" }}>
              {IC_PINOUT_SPECS.map((item) => (
                <div key={item.pin} dir="ltr" className="flex items-center justify-between gap-4 px-4 py-2.5 font-mono text-xs" style={{ borderColor: "var(--app-border)" }}>
                  <span style={{ color: accentHex }}>{item.pin}</span>
                  <span className="opacity-70">{item.name}</span>
                  <span className="font-semibold text-end" style={{ color: "var(--app-ink)" }}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tagged Release Changelog (#9) */}
        <div className="space-y-4 mb-14">
          <span dir="ltr" className="block font-mono text-xs uppercase tracking-[0.18em]" style={{ color: accentHex }}>
            RELEASE LOG // SHAMS RADIO
          </span>
          <div className="divide-y border" style={{ borderColor: "var(--app-border)" }}>
            {localized.changelog.map((entry) => {
              const tag = RELEASE_TAGS[entry.version] ?? { label: "RELEASE", tone: "muted" as const };
              const tagColor = tag.tone === "accent" ? accentHex : tag.tone === "emerald" ? emeraldHex : "var(--app-muted)";
              return (
                <div key={entry.version} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4" style={{ borderColor: "var(--app-border)" }}>
                  <div className="flex flex-wrap items-center gap-3">
                    <span dir="ltr" className="font-mono text-sm font-bold" style={{ color: accentHex }}>{entry.version}</span>
                    <span dir="ltr" className="font-mono text-[10px] px-2 py-0.5 border" style={{ borderColor: tagColor, color: tagColor }}>
                      {tag.label}
                    </span>
                    <p className="text-sm" style={{ color: "var(--app-ink)" }}>{entry.notes}</p>
                  </div>
                  <span className="font-mono text-xs shrink-0" style={{ color: "var(--app-muted)" }}>{entry.date}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Technical Radio FAQ Accordion (#7) */}
        <div className="space-y-4">
          <span dir="ltr" className="block font-mono text-xs uppercase tracking-[0.18em]" style={{ color: accentHex }}>
            TECHNICAL FAQ // QUICK ANSWERS
          </span>
          <div className="border divide-y" style={{ borderColor: "var(--app-border)" }}>
            {RADIO_FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.qEn} style={{ borderColor: "var(--app-border)" }}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 px-5 py-4 text-start cursor-pointer"
                  >
                    <span className="font-serif text-lg font-bold" style={{ color: "var(--app-ink)" }}>
                      {isAr ? faq.qAr : faq.qEn}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 ${isMinimal ? "" : "transition-transform"} ${isOpen ? "rotate-180" : ""}`}
                      style={{ color: accentHex }}
                    />
                  </button>
                  {isOpen && (
                    <p className="px-5 pb-5 text-sm leading-relaxed" style={{ color: "var(--app-muted)" }}>
                      {isAr ? faq.aAr : faq.aEn}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          CHAPTER 6: SPLIT-WIPE SIGNAL PURITY COMPARISON
      ===================================================================== */}
      <section
        id="ch-purity"
        className="relative z-20 w-full py-20 sm:py-24 px-[4vw] lg:px-[6vw] xl:pe-44"
        style={{ backgroundColor: isDark ? "#080A0D" : "#D9D4C8" }}
      >
        <div className="mb-10">
          <span dir="ltr" className="block font-mono text-xs uppercase tracking-[0.2em] mb-2" style={{ color: accentHex }}>
            06 {"//"} SIGNAL PURITY COMPARISON
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl font-black" style={{ color: "var(--app-ink)" }}>
            {isAr ? "الفرق بين الضجيج ونقاء راديو شمس" : "Noise vs. Pure Shams Radio"}
          </h2>
        </div>

        {isMinimal ? (
          <div className="grid grid-cols-1 md:grid-cols-2 border" style={{ borderColor: "var(--app-border)" }}>
            {[SIGNAL_PURITY_COMPARE.legacy, SIGNAL_PURITY_COMPARE.shams].map((col, idx) => (
              <div key={col.tagEn} className="p-8 space-y-4" style={{ backgroundColor: idx === 1 ? (isDark ? "#131917" : "#EDE9DF") : "transparent" }}>
                <span className="font-mono text-xs" style={{ color: idx === 1 ? emeraldHex : "var(--app-muted)" }}>
                  {isAr ? col.tagAr : col.tagEn}
                </span>
                <h3 className="font-serif text-2xl font-bold" style={{ color: "var(--app-ink)" }}>
                  {isAr ? col.titleAr : col.titleEn}
                </h3>
                <ul className="space-y-2 text-sm" style={{ color: "var(--app-muted)" }}>
                  {(isAr ? col.itemsAr : col.itemsEn).map((line) => (
                    <li key={line}>• {line}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : (
          <div className="relative overflow-hidden border min-h-[280px]" style={{ borderColor: "var(--app-border)" }}>
            {/* Base Layer: Legacy Noisy Stream */}
            <div className="p-8 sm:p-12 space-y-5" style={{ backgroundColor: isDark ? "#171112" : "#DDD6CC" }}>
              <span className="font-mono text-xs uppercase tracking-[0.16em]" style={{ color: "var(--app-muted)" }}>
                {isAr ? SIGNAL_PURITY_COMPARE.legacy.tagAr : SIGNAL_PURITY_COMPARE.legacy.tagEn}
              </span>
              <h3 className="font-serif text-3xl font-bold opacity-80" style={{ color: "var(--app-ink)" }}>
                {isAr ? SIGNAL_PURITY_COMPARE.legacy.titleAr : SIGNAL_PURITY_COMPARE.legacy.titleEn}
              </h3>
              <ul className="space-y-2.5 text-sm opacity-80" style={{ color: "var(--app-muted)" }}>
                {(isAr ? SIGNAL_PURITY_COMPARE.legacy.itemsAr : SIGNAL_PURITY_COMPARE.legacy.itemsEn).map((line) => (
                  <li key={line}>✕ {line}</li>
                ))}
              </ul>
            </div>

            {/* Reveal Layer: Pure Shams Radio (scroll-scrubbed clip-path wipe) */}
            <div
              data-purity-wipe
              className="absolute inset-0 p-8 sm:p-12 space-y-5"
              style={{
                backgroundColor: isDark ? "#0F1D19" : "#EDE9DF",
                borderInlineStart: `3px solid ${emeraldHex}`,
              }}
            >
              <span className="font-mono text-xs uppercase tracking-[0.16em]" style={{ color: emeraldHex }}>
                {isAr ? SIGNAL_PURITY_COMPARE.shams.tagAr : SIGNAL_PURITY_COMPARE.shams.tagEn}
              </span>
              <h3 className="font-serif text-3xl font-bold" style={{ color: "var(--app-ink)" }}>
                {isAr ? SIGNAL_PURITY_COMPARE.shams.titleAr : SIGNAL_PURITY_COMPARE.shams.titleEn}
              </h3>
              <ul className="space-y-2.5 text-sm" style={{ color: "var(--app-ink)" }}>
                {(isAr ? SIGNAL_PURITY_COMPARE.shams.itemsAr : SIGNAL_PURITY_COMPARE.shams.itemsEn).map((line) => (
                  <li key={line}>✓ {line}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </section>

      {/* =====================================================================
          CHAPTER 7: OPEN WEBGL BENCHMARKS + SCROLL ARC GAUGES (#2)
      ===================================================================== */}
      <section
        id="ch-benchmarks"
        className="relative w-full py-20 sm:py-28 px-[4vw] lg:px-[6vw] xl:pe-44"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-8 items-center justify-items-center">
          {benchmarks.map((b, idx) => (
            <div
              key={b.label}
              onClick={emitFieldPulse}
              className={`relative mx-auto h-64 w-64 sm:h-72 sm:w-72 flex flex-col items-center justify-center text-center px-9 cursor-pointer ${isFull ? "backdrop-blur-[2px]" : ""}`}
            >
              {/* Scroll-Scrubbed Arc Gauge (#2) */}
              <svg
                aria-hidden="true"
                viewBox="0 0 200 200"
                className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
              >
                <circle cx="100" cy="100" r="90" fill="none" stroke="var(--app-border)" strokeWidth="2" />
                <circle
                  data-arc-gauge
                  cx="100"
                  cy="100"
                  r="90"
                  fill="none"
                  stroke={idx === 1 ? emeraldHex : accentHex}
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeDasharray={isMinimal ? "475 566" : undefined}
                />
              </svg>

              <div aria-hidden="true" className="pointer-events-none absolute inset-3 rounded-full -z-10 blur-xl" style={haloStyle} />

              <span className="font-mono text-[11px] uppercase tracking-[0.12em] mb-2 leading-snug" style={{ color: "var(--app-muted)" }}>
                0{idx + 1} · {b.label}
              </span>
              <div
                data-count-value={b.value}
                className="font-serif ltr:font-[family-name:var(--font-display-bold)] font-black leading-none tracking-tight tabular-nums"
                style={{ fontSize: "clamp(2.6rem, 4.1vw, 3.85rem)", color: accentHex }}
              >
                {b.value}
              </div>
              {b.unit && (
                <span className="mt-2.5 font-sans text-xs sm:text-sm font-semibold" style={{ color: "var(--app-ink)" }}>
                  {b.unit}
                </span>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* =====================================================================
          CHAPTER 8: 45° SEAM (#5) -> PRIVACY SEAL + DOWNLOADS + SHA-256 (#8)
      ===================================================================== */}
      <DiagonalPcbSeam
        topColor="transparent"
        bottomColor="var(--app-surface)"
        accentColor={accentHex}
      />
      <section
        id="downloads"
        data-act="seal"
        className="cv-auto relative z-20 w-full pt-14 pb-20 px-[4vw] lg:px-[6vw] xl:pe-44"
        style={{ backgroundColor: "var(--app-surface)", ...vellumPattern }}
      >
        <svg aria-hidden="true" viewBox="0 0 1600 50" preserveAspectRatio="none" className="w-full h-12 overflow-visible mb-10 opacity-85">
          <path data-scroll-draw="converge" d="M 0 12 L 420 12 L 460 40 L 1140 40 L 1180 12 L 1600 12" fill="none" stroke={accentHex} strokeWidth="1.6" />
          <path data-scroll-draw="seal" d="M 200 28 L 1400 28" fill="none" stroke={emeraldHex} strokeWidth="1.2" strokeDasharray="5 5" />
        </svg>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-12">
          <div className="max-w-2xl space-y-4">
            <div dir="ltr" className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-[0.2em]">
              <span style={{ color: accentHex }}>TX_TERMINAL {"//"} {app.version}</span>
              <span style={{ color: "var(--app-muted)" }}>· {app.size}</span>
              <span style={{ color: emeraldHex }}>· ZERO-TELEMETRY SEAL</span>
            </div>

            <h2 className="font-serif text-4xl sm:text-6xl font-black leading-tight" style={{ color: "var(--app-ink)" }}>
              {isAr ? "استقبل الإشارة مباشرة على جهازك." : "Receive the signal directly."}
            </h2>

            <p className="inline-flex items-center gap-2.5 text-sm" style={{ color: "var(--app-muted)" }}>
              <ShieldCheck className="h-4 w-4 shrink-0" style={{ color: accentHex }} />
              <span>
                {localized.requirements} — {latestRelease.notes}
              </span>
            </p>

            <Link
              href="/verify"
              className="inline-flex items-center gap-2 text-xs font-mono underline underline-offset-4 hover:opacity-80"
              style={{ color: emeraldHex }}
            >
              <span>{isAr ? "عرض بصمات التحقق الكاملة في صفحة التحقق (/verify)" : "Inspect signed checksums on /verify"}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap gap-6">
            {app.downloads.map((dl, idx) => {
              const kind = idx === 0 ? "android" : "windows";
              const hash = CHECKSUM_PREVIEW[kind];
              const isCopied = copiedHash === kind;
              const isRecommended =
                app.downloads.length > 1 &&
                isPreferredDownloadPlatform(dl.platform, detectedPlatform);
              const busColor = idx === 0 ? accentHex : emeraldHex;
              return (
                <div key={dl.platform + dl.filename} className="space-y-2.5">
                  <a
                    href={dl.url}
                    download
                    onClick={emitFieldPulse}
                    data-recommended={isRecommended ? "true" : undefined}
                    className="group flex flex-col gap-1.5 pb-3 border-b-2"
                    style={{ borderColor: busColor }}
                  >
                    <span dir="ltr" className="inline-flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em]" style={{ color: "var(--app-muted)" }}>
                      <span>BUS_0{idx + 1} {"//"} {dl.filename}</span>
                      {isRecommended && (
                        <span
                          className="border px-1.5 py-0.5 text-[9px] tracking-[0.14em]"
                          style={{ borderColor: busColor, color: busColor }}
                        >
                          {isAr ? "لجهازك" : "YOUR DEVICE"}
                        </span>
                      )}
                    </span>
                    <span className="inline-flex items-center gap-3 text-xl sm:text-2xl font-serif font-bold">
                      <span style={{ color: "var(--app-ink)" }}>
                        {localized.downloadLabels?.[dl.platform] ?? dl.label}
                      </span>
                      <Download className="h-5 w-5" style={{ color: busColor }} />
                    </span>
                  </a>

                  {/* SHA-256 Checksum Copy Node (#8) */}
                  <button
                    type="button"
                    onClick={() => handleCopyChecksum(kind)}
                    dir="ltr"
                    className="inline-flex items-center gap-2 font-mono text-[10px] border px-2.5 py-1 cursor-pointer hover:opacity-85"
                    style={{ borderColor: "var(--app-border)", color: "var(--app-muted)" }}
                  >
                    {isCopied ? <Check className="h-3 w-3" style={{ color: emeraldHex }} /> : <Copy className="h-3 w-3" />}
                    <span>SHA-256: {hash.slice(0, 12)}…</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
