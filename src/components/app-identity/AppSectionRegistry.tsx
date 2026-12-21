"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowLeft,
  Check,
  Download,
  ExternalLink,
  ShieldCheck,
  Sliders,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);
import {
  getLocalizedApp,
  type AppIdentityConfig,
  type AppRelease,
  type AppSectionId,
} from "@/data/apps";
import { GeometricMotif } from "@/components/GeometricMotif";
import { WatazawwaduGallery } from "@/components/app-identity/WatazawwaduGallery";
import { WatazawwaduExperience } from "@/components/app-identity/WatazawwaduExperience";
import { KhayalGallery } from "@/components/app-identity/KhayalGallery";
import { KhayalExperience } from "@/components/app-identity/KhayalExperience";
import { useLanguage } from "@/components/LanguageProvider";
import { usePerformance } from "@/components/PerformanceProvider";

const AppSceneCanvas = dynamic(
  () =>
    import("@/components/app-identity/AppSceneCanvas").then(
      (m) => m.AppSceneCanvas
    ),
  { ssr: false }
);

/** Renders the WebGL identity scene only when the performance mode allows it. */
function PerfAppScene({ identity }: { identity: AppIdentityConfig }) {
  const { mode } = usePerformance();
  if (mode === "full" || mode === "balanced") {
    return <AppSceneCanvas identity={identity} />;
  }
  return (
    <div
      aria-hidden="true"
      className="perf-static-scene absolute inset-0 z-0 pointer-events-none"
    />
  );
}

interface SectionProps {
  app: AppRelease;
  identity: AppIdentityConfig;
}

function scrollToSection(e: React.MouseEvent<HTMLAnchorElement>, id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  e.preventDefault();
  if (window.__shamsLenis) {
    window.__shamsLenis.scrollTo(target, { duration: 1.1, offset: -92 });
  } else {
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function TiltPhoneFrame({ src, alt }: { src: string; alt: string }) {
  const frameRef = useRef<HTMLDivElement>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${px * 12}deg) rotateX(${-py * 12}deg) scale3d(1.02, 1.02, 1.02)`;
  };

  const handlePointerLeave = () => {
    if (frameRef.current) {
      frameRef.current.style.transform =
        "perspective(900px) rotateY(0deg) rotateX(0deg) scale3d(1, 1, 1)";
    }
  };

  return (
    <div
      ref={frameRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="mx-auto max-w-[270px] overflow-hidden rounded-[28px] p-2 shadow-2xl transition-transform duration-300 ease-out will-change-transform"
      style={{
        backgroundColor: "var(--app-bg)",
        border: "2px solid var(--app-gold, var(--app-accent))",
      }}
    >
      <div className="relative w-full aspect-[9/19.5] overflow-hidden rounded-[20px]">
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(max-width: 768px) 270px, 270px"
          priority
          className="object-cover object-top"
        />
      </div>
    </div>
  );
}

function HeroVariant({ app, identity }: SectionProps) {
  const { layout } = identity;
  const { lang } = useLanguage();
  const content = getLocalizedApp(app, lang);

  const badge = (
    <div
      className="inline-flex items-center gap-2.5 rounded-full px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.18em]"
      style={{
        border: "1px solid var(--app-border)",
        backgroundColor: "var(--app-surface)",
        color: "var(--app-accent)",
      }}
    >
      <span>
        {app.index} / {content.categoryLabel}
      </span>
      <span>·</span>
      <span>{app.version}</span>
    </div>
  );

  const platforms = (
    <div className="mt-6 flex flex-wrap gap-2">
      {app.platforms.map((platform) => (
        <span
          key={platform}
          className="rounded-md px-3 py-1 font-mono text-[11px] uppercase tracking-[0.14em]"
          style={{
            backgroundColor: "var(--app-surface)",
            border: "1px solid var(--app-border)",
            color: "var(--app-ink)",
          }}
        >
          {content.platformLabels?.[platform] ?? platform}
        </span>
      ))}
    </div>
  );

  if (layout === "immersive-hero") {
    return (
      <section
        className="relative min-h-[76vh] flex flex-col justify-center overflow-hidden rounded-3xl px-6 sm:px-14 py-20"
        style={{ border: "1px solid var(--app-border)" }}
      >
        <PerfAppScene identity={identity} />
        <div className="relative z-10 max-w-3xl">
          {badge}
          <h1
            className="mt-5 text-5xl sm:text-7xl font-bold leading-[0.98] tracking-tight"
            style={{ fontFamily: "var(--app-font-display)" }}
          >
            {content.name}
          </h1>
          <p
            className="mt-4 text-xl sm:text-2xl opacity-90"
            style={{ color: "var(--app-accent)" }}
          >
            {content.tagline}
          </p>
          <p
            className="mt-5 max-w-xl text-base leading-relaxed"
            style={{ color: "var(--app-muted)" }}
          >
            {content.description}
          </p>
          {platforms}
          {app.id === "watazawwadu" && (
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#interactive-demo"
                onClick={(e) => scrollToSection(e, "interactive-demo")}
                className="rounded-full px-5 py-2.5 font-mono text-xs uppercase tracking-[0.14em] transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: "var(--app-accent)",
                  color: "var(--app-bg)",
                }}
              >
                {lang === "ar" ? "جرّب التطبيق مباشرة" : "Try Live Sandbox"}
              </a>
              <a
                href="#watazawwadu-gallery"
                onClick={(e) => scrollToSection(e, "watazawwadu-gallery")}
                className="rounded-full px-5 py-2.5 font-mono text-xs uppercase tracking-[0.14em] transition-opacity hover:opacity-80"
                style={{
                  backgroundColor: "var(--app-bg)",
                  color: "var(--app-ink)",
                  border: "1px solid var(--app-border)",
                }}
              >
                {lang === "ar" ? "تصفح الـ 15 شاشة" : "Browse 15 Screens"}
              </a>
              <a
                href="#app-downloads"
                onClick={(e) => scrollToSection(e, "app-downloads")}
                className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-mono text-xs uppercase tracking-[0.14em] transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: "var(--app-ink)",
                  color: "var(--app-bg)",
                }}
              >
                <Download className="h-3.5 w-3.5" />
                <span>{lang === "ar" ? "تحميل التطبيق" : "Download App"}</span>
              </a>
            </div>
          )}
        </div>
      </section>
    );
  }

  if (layout === "bento-instrument") {
    return (
      <section id="app-hero" className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div
          className="lg:col-span-8 relative overflow-hidden rounded-3xl p-8 sm:p-12 flex flex-col justify-between min-h-[380px] backdrop-blur-md"
          style={{
            backgroundColor: "var(--app-glass, var(--app-surface))",
            border: "1px solid var(--app-border)",
          }}
        >
          <PerfAppScene identity={identity} />
          <div className="relative z-10">
            {badge}
            <h1
              className="mt-5 text-5xl sm:text-6xl font-semibold tracking-tight"
              style={{ fontFamily: "var(--app-font-display)" }}
            >
              {content.name}
            </h1>
            <p
              className="mt-3 text-lg sm:text-xl max-w-xl"
              style={{ color: "var(--app-muted)" }}
            >
              {content.tagline}
            </p>
          </div>
          <div className="relative z-10 pt-6">
            {platforms}
            {app.id === "khayal" && (
              <div className="mt-5 flex flex-wrap gap-3">
                <a
                  href="#interactive-demo"
                  onClick={(e) => scrollToSection(e, "interactive-demo")}
                  className="rounded-full px-5 py-2.5 font-mono text-xs uppercase tracking-[0.14em] transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: "var(--app-accent)",
                    color: "var(--app-bg)",
                  }}
                >
                  {lang === "ar" ? "جرّب المرسم مباشرة" : "Try Live Canvas"}
                </a>
                <a
                  href="#khayal-gallery"
                  onClick={(e) => scrollToSection(e, "khayal-gallery")}
                  className="rounded-full px-5 py-2.5 font-mono text-xs uppercase tracking-[0.14em] transition-opacity hover:opacity-80"
                  style={{
                    backgroundColor: "var(--app-bg)",
                    color: "var(--app-ink)",
                    border: "1px solid var(--app-border)",
                  }}
                >
                  {lang === "ar" ? "تصفح الـ 14 شاشة" : "Browse 14 Screens"}
                </a>
                <a
                  href="#app-downloads"
                  onClick={(e) => scrollToSection(e, "app-downloads")}
                  className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-mono text-xs uppercase tracking-[0.14em] transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: "var(--app-ink)",
                    color: "var(--app-bg)",
                  }}
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{lang === "ar" ? "تحميل التطبيق" : "Download App"}</span>
                </a>
              </div>
            )}
          </div>
        </div>

        <div
          className="lg:col-span-4 rounded-3xl p-6 flex flex-col justify-between backdrop-blur-md"
          style={{
            backgroundColor: "var(--app-glass, var(--app-surface))",
            border: "1px solid var(--app-border)",
          }}
        >
          {app.id === "khayal" ? (
            <div
              className="relative overflow-hidden rounded-2xl aspect-[16/10] shadow-lg"
              style={{ border: "2px solid var(--app-gold, var(--app-accent))" }}
            >
              <Image
                src="/apps/khayal/screen-02.jpg"
                alt={content.name}
                fill
                sizes="(max-width: 1024px) 100vw, 480px"
                priority
                className="object-cover"
              />
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl aspect-square">
              <GeometricMotif variant={app.motif} />
            </div>
          )}
          <p
            className="mt-5 text-sm leading-relaxed"
            style={{ color: "var(--app-muted)" }}
          >
            {content.description}
          </p>
        </div>
      </section>
    );
  }

  if (layout === "minimal-spec") {
    return (
      <section
        className="relative overflow-hidden rounded-3xl p-8 sm:p-14"
        style={{
          backgroundColor: "var(--app-surface)",
          border: "1px solid var(--app-border)",
        }}
      >
        <PerfAppScene identity={identity} />
        <div className="relative z-10 max-w-3xl">
          {badge}
          <h1
            className="mt-6 text-4xl sm:text-6xl font-bold tracking-tight"
            style={{ fontFamily: "var(--app-font-display)" }}
          >
            &gt; {content.name}_
          </h1>
          <p
            className="mt-4 text-lg font-mono"
            style={{ color: "var(--app-accent)" }}
          >
            {content.tagline}
          </p>
          <p
            className="mt-4 text-base leading-relaxed"
            style={{ color: "var(--app-muted)" }}
          >
            {content.description}
          </p>
          {platforms}
          {app.id === "watazawwadu" && (
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#interactive-demo"
                onClick={(e) => scrollToSection(e, "interactive-demo")}
                className="rounded-full px-5 py-2.5 font-mono text-xs uppercase tracking-[0.14em] transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: "var(--app-accent)",
                  color: "var(--app-bg)",
                }}
              >
                {lang === "ar" ? "جرّب التطبيق مباشرة" : "Try Live Sandbox"}
              </a>
              <a
                href="#watazawwadu-gallery"
                onClick={(e) => scrollToSection(e, "watazawwadu-gallery")}
                className="rounded-full px-5 py-2.5 font-mono text-xs uppercase tracking-[0.14em] transition-opacity hover:opacity-80"
                style={{
                  backgroundColor: "var(--app-bg)",
                  color: "var(--app-ink)",
                  border: "1px solid var(--app-border)",
                }}
              >
                {lang === "ar" ? "تصفح الـ 15 شاشة" : "Browse 15 Screens"}
              </a>
              <a
                href="#app-downloads"
                onClick={(e) => scrollToSection(e, "app-downloads")}
                className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-mono text-xs uppercase tracking-[0.14em] transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: "var(--app-ink)",
                  color: "var(--app-bg)",
                }}
              >
                <Download className="h-3.5 w-3.5" />
                <span>{lang === "ar" ? "تحميل التطبيق" : "Download App"}</span>
              </a>
            </div>
          )}
        </div>
      </section>
    );
  }

  // Default: editorial-split
  return (
    <section
      id="app-hero"
      className="scroll-mt-24 relative overflow-hidden rounded-3xl p-8 sm:p-12 backdrop-blur-md"
      style={{
        backgroundColor: "var(--app-glass, var(--app-surface))",
        border: "1px solid var(--app-border)",
      }}
    >
      <PerfAppScene identity={identity} />
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-5">
          {app.id === "watazawwadu" ? (
            <TiltPhoneFrame
              src="/apps/watazawwadu/screen-05.jpeg"
              alt={content.name}
            />
          ) : (
            <div
              className="overflow-hidden rounded-2xl p-3"
              style={{
                backgroundColor: "var(--app-bg)",
                border: "1px solid var(--app-border)",
              }}
            >
              <div className="overflow-hidden rounded-xl aspect-square">
                <GeometricMotif variant={app.motif} />
              </div>
            </div>
          )}
        </div>
        <div className="lg:col-span-7">
          {badge}
          <h1
            className="mt-4 text-5xl sm:text-6xl font-medium leading-tight"
            style={{ fontFamily: "var(--app-font-display)" }}
          >
            {content.name}
          </h1>
          <p
            className="mt-3 text-xl italic"
            style={{
              fontFamily: "var(--app-font-display)",
              color: "var(--app-accent)",
            }}
          >
            {content.tagline}
          </p>
          <p
            className="mt-5 text-base leading-relaxed"
            style={{ color: "var(--app-muted)" }}
          >
            {content.description}
          </p>
          {platforms}
          {app.id === "watazawwadu" && (
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#interactive-demo"
                onClick={(e) => scrollToSection(e, "interactive-demo")}
                className="rounded-full px-5 py-2.5 font-mono text-xs uppercase tracking-[0.14em] transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: "var(--app-accent)",
                  color: "var(--app-bg)",
                }}
              >
                {lang === "ar" ? "جرّب التطبيق مباشرة" : "Try Live Sandbox"}
              </a>
              <a
                href="#watazawwadu-gallery"
                onClick={(e) => scrollToSection(e, "watazawwadu-gallery")}
                className="rounded-full px-5 py-2.5 font-mono text-xs uppercase tracking-[0.14em] transition-opacity hover:opacity-80"
                style={{
                  backgroundColor: "var(--app-bg)",
                  color: "var(--app-ink)",
                  border: "1px solid var(--app-border)",
                }}
              >
                {lang === "ar" ? "تصفح الـ 15 شاشة" : "Browse 15 Screens"}
              </a>
              <a
                href="#app-downloads"
                onClick={(e) => scrollToSection(e, "app-downloads")}
                className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-mono text-xs uppercase tracking-[0.14em] transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: "var(--app-ink)",
                  color: "var(--app-bg)",
                }}
              >
                <Download className="h-3.5 w-3.5" />
                <span>{lang === "ar" ? "تحميل التطبيق" : "Download App"}</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function ShowcaseGallerySection({ app }: SectionProps) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const content = getLocalizedApp(app, lang);

  if (app.id === "watazawwadu") {
    return <WatazawwaduGallery />;
  }
  if (app.id === "khayal") {
    return <KhayalGallery />;
  }

  const frames =
    app.id === "watazawwadu"
      ? isAr
        ? [
            { title: "مصحف متقن", subtitle: "قراءة مريحة برسم واضح وتفسير فوري" },
            { title: "حصن المسلم والأذكار", subtitle: "أذكار الصباح والمساء بتجربة هادئة" },
            { title: "مواقيت الصلاة والقبلة", subtitle: "حساب دقيق محلياً بدون إنترنت" },
          ]
        : [
            { title: "Clean Mushaf Reader", subtitle: "Crisp typography with instant tafsir" },
            { title: "Daily Adhkar", subtitle: "Morning & evening remembrances" },
            { title: "Prayer & Qibla", subtitle: "Accurate offline local calculation" },
          ]
      : content.highlights.slice(0, 3).map((h, idx) => ({
          title: isAr ? `ركيزة 0${idx + 1}` : `Module 0${idx + 1}`,
          subtitle: h,
        }));

  return (
    <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {frames.map((frame, i) => (
        <div
          key={frame.title}
          className="rounded-2xl p-5 flex flex-col justify-between"
          style={{
            backgroundColor: "var(--app-surface)",
            border: "1px solid var(--app-border)",
          }}
        >
          <div
            className="h-36 rounded-xl mb-4 flex items-center justify-center font-mono text-xs uppercase tracking-[0.16em]"
            style={{
              backgroundColor: "var(--app-bg)",
              border: "1px solid var(--app-border)",
              color: "var(--app-accent)",
            }}
          >
            0{i + 1} · {content.name}
          </div>
          <div>
            <h3
              className="text-lg font-medium"
              style={{ fontFamily: "var(--app-font-display)" }}
            >
              {frame.title}
            </h3>
            <p className="text-xs mt-1" style={{ color: "var(--app-muted)" }}>
              {frame.subtitle}
            </p>
          </div>
        </div>
      ))}
    </section>
  );
}

function InteractiveDemoSection({ app }: SectionProps) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const content = getLocalizedApp(app, lang);
  const [intensity, setIntensity] = useState(65);
  const [stripes, setStripes] = useState(14);
  const [stationIdx, setStationIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  if (app.id === "watazawwadu") {
    return <WatazawwaduExperience />;
  }
  if (app.id === "khayal") {
    return <KhayalExperience />;
  }

  if (app.id === "shams-radio") {
    const stations = isAr
      ? [
          { name: "إذاعة القرآن الكريم — القاهرة", freq: "98.2 FM" },
          { name: "الهدوء الكلاسيكي", freq: "101.4 FM" },
          { name: "موسيقى تركيز للعمل", freq: "104.8 FM" },
        ]
      : [
          { name: "Quran Kareem — Cairo", freq: "98.2 FM" },
          { name: "Ambient Focus Stream", freq: "101.4 FM" },
          { name: "Editorial Lo-Fi Desk", freq: "104.8 FM" },
        ];
    const current = stations[stationIdx] ?? stations[0];

    return (
      <section
        className="rounded-3xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
        style={{
          backgroundColor: "var(--app-surface)",
          border: "1px solid var(--app-border)",
        }}
      >
        <div className="lg:col-span-6 space-y-5">
          <div
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em]"
            style={{ color: "var(--app-accent)" }}
          >
            <Sliders className="h-3.5 w-3.5" />
            <span>
              {isAr
                ? `معاينة البث التفاعلية — ${content.name}`
                : `Interactive Tuner Preview — ${content.name}`}
            </span>
          </div>
          <h2
            className="text-3xl font-medium"
            style={{ fontFamily: "var(--app-font-display)" }}
          >
            {current.name}
          </h2>
          <div className="flex flex-wrap gap-2">
            {stations.map((st, idx) => (
              <button
                key={st.freq}
                type="button"
                onClick={() => setStationIdx(idx)}
                className="rounded-full px-3.5 py-1.5 font-mono text-xs transition-colors cursor-pointer"
                style={{
                  backgroundColor:
                    stationIdx === idx ? "var(--app-accent)" : "var(--app-bg)",
                  color:
                    stationIdx === idx ? "var(--app-bg)" : "var(--app-ink)",
                  border: "1px solid var(--app-border)",
                }}
              >
                {st.freq}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="rounded-full px-5 py-2.5 font-mono text-xs uppercase tracking-[0.14em] cursor-pointer"
            style={{
              backgroundColor: "var(--app-ink)",
              color: "var(--app-bg)",
            }}
          >
            {playing
              ? isAr
                ? "إيقاف المعاينة"
                : "Pause Preview"
              : isAr
                ? "تشغيل المعاينة"
                : "Start Tuner Preview"}
          </button>
        </div>

        <div className="lg:col-span-6">
          <div
            className="relative h-64 rounded-2xl overflow-hidden flex flex-col items-center justify-center gap-4 px-6"
            style={{
              backgroundColor: "var(--app-bg)",
              border: "1px solid var(--app-border)",
            }}
          >
            <div className="font-mono text-2xl font-bold" style={{ color: "var(--app-accent)" }}>
              {current.freq}
            </div>
            <div className="flex items-end gap-1.5 h-20">
              {[28, 52, 74, 42, 86, 64, 92, 48, 70, 36, 60, 44].map((h, i) => (
                <div
                  key={i}
                  className="w-2 rounded-full transition-all duration-300"
                  style={{
                    height: playing ? `${h}%` : `${Math.max(16, Math.round(h * 0.25))}%`,
                    backgroundColor: "var(--app-accent)",
                    opacity: playing ? 0.9 : 0.35,
                  }}
                />
              ))}
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.16em]" style={{ color: "var(--app-muted)" }}>
              {playing
                ? isAr
                  ? "بث تجريبي نشط · جودة عالية"
                  : "LIVE SIGNAL SIMULATION · LOW LATENCY"
                : isAr
                  ? "متوقف مؤقتاً"
                  : "STANDBY · SELECT FREQUENCY"}
            </span>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      className="rounded-3xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
      style={{
        backgroundColor: "var(--app-surface)",
        border: "1px solid var(--app-border)",
      }}
    >
      <div className="lg:col-span-6 space-y-5">
        <div
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em]"
          style={{ color: "var(--app-accent)" }}
        >
          <Sliders className="h-3.5 w-3.5" />
          <span>
            {isAr
              ? `معاينة تفاعلية — ${content.name}`
              : `Interactive Uniform Sandbox — ${content.name}`}
          </span>
        </div>
        <h2
          className="text-3xl font-medium"
          style={{ fontFamily: "var(--app-font-display)" }}
        >
          {isAr ? "التحكم الفوري بالخصائص" : "Real-time Parameter Control"}
        </h2>
        <div className="space-y-4 pt-2">
          <label className="block">
            <span className="flex justify-between font-mono text-xs mb-1.5">
              <span>uGlowIntensity</span>
              <span>{(intensity / 100).toFixed(2)}</span>
            </span>
            <input
              type="range"
              min={10}
              max={100}
              value={intensity}
              onChange={(e) => setIntensity(Number(e.target.value))}
              className="w-full accent-[var(--app-accent)]"
            />
          </label>
          <label className="block">
            <span className="flex justify-between font-mono text-xs mb-1.5">
              <span>uScanlineCount</span>
              <span>{stripes}</span>
            </span>
            <input
              type="range"
              min={4}
              max={24}
              value={stripes}
              onChange={(e) => setStripes(Number(e.target.value))}
              className="w-full accent-[var(--app-accent)]"
            />
          </label>
        </div>
      </div>

      <div className="lg:col-span-6">
        <div
          className="relative h-64 rounded-2xl overflow-hidden flex items-center justify-center"
          style={{
            backgroundColor: "var(--app-bg)",
            border: "1px solid var(--app-border)",
          }}
        >
          <div
            className="h-36 w-36 rounded-full transition-all duration-200"
            style={{
              backgroundColor: "var(--app-accent)",
              opacity: intensity / 100,
              boxShadow: `0 0 ${intensity}px var(--app-accent)`,
            }}
          />
          <div
            className="absolute inset-x-0 bottom-0 h-1/2"
            style={{
              backgroundImage: `repeating-linear-gradient(to bottom, transparent, transparent ${Math.max(
                2,
                26 - stripes
              )}px, var(--app-bg) ${Math.max(
                2,
                26 - stripes
              )}px, var(--app-bg) ${Math.max(4, 28 - stripes)}px)`,
            }}
          />
        </div>
      </div>
    </section>
  );
}

function FeatureBentoSection({ app }: SectionProps) {
  const { lang, t } = useLanguage();
  const content = getLocalizedApp(app, lang);
  const isOddBento = content.highlights.length >= 3 && content.highlights.length % 2 === 1;

  return (
    <section id="app-features" className="scroll-mt-24">
      <h2
        className="font-mono text-xs uppercase tracking-[0.2em] mb-4"
        style={{ color: "var(--app-gold, var(--app-accent))" }}
      >
        {t.modal.capabilities}
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {content.highlights.map((item, idx) => {
          const isLead = isOddBento && idx === 0;
          return (
            <div
              key={item}
              className={`rounded-2xl p-5 sm:p-6 flex items-start gap-3.5 backdrop-blur-md transition-transform duration-300 hover:-translate-y-0.5 ${
                isLead ? "sm:col-span-2" : ""
              }`}
              style={{
                backgroundColor: "var(--app-glass, var(--app-surface))",
                border: isLead
                  ? "1px solid var(--app-gold, var(--app-accent))"
                  : "1px solid var(--app-border)",
              }}
            >
              <span
                className="font-mono text-xs font-bold mt-0.5 shrink-0"
                style={{ color: "var(--app-gold, var(--app-accent))" }}
              >
                0{idx + 1}
              </span>
              <span className={`${isLead ? "text-base font-medium" : "text-sm"} leading-relaxed`}>
                {item}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function BenchmarksSection({ app }: SectionProps) {
  const { lang } = useLanguage();
  const content = getLocalizedApp(app, lang);
  const benchmarks = content.benchmarks ?? app.benchmarks;
  if (!benchmarks?.length) return null;
  return (
    <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {benchmarks.map((b) => (
        <div
          key={b.label}
          className="rounded-2xl p-6 backdrop-blur-md"
          style={{
            backgroundColor: "var(--app-glass, var(--app-surface))",
            border: "1px solid var(--app-border)",
          }}
        >
          <span
            className="block font-mono text-[11px] uppercase tracking-[0.16em]"
            style={{ color: "var(--app-muted)" }}
          >
            {b.label}
          </span>
          <div
            className="mt-2 text-4xl font-semibold"
            style={{
              fontFamily: "var(--app-font-display)",
              color: "var(--app-gold, var(--app-accent))",
            }}
          >
            {b.value}{" "}
            {b.unit && (
              <span
                className="text-sm font-mono font-normal"
                style={{ color: "var(--app-muted)" }}
              >
                {b.unit}
              </span>
            )}
          </div>
        </div>
      ))}
    </section>
  );
}

function DownloadsSection({ app }: SectionProps) {
  const [downloadedPlatform, setDownloadedPlatform] = useState<string | null>(
    null
  );
  const { lang, t } = useLanguage();
  const content = getLocalizedApp(app, lang);

  return (
    <section
      id="app-downloads"
      className="scroll-mt-24 rounded-3xl p-6 sm:p-10 backdrop-blur-md"
      style={{
        backgroundColor: "var(--app-glass, var(--app-surface))",
        border: "1px solid var(--app-border)",
      }}
    >
      <div
        className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-6"
        style={{ borderBottom: "1px solid var(--app-border)" }}
      >
        <span className="font-mono text-xs uppercase tracking-[0.18em]">
          {t.modal.distribution}
        </span>
        <span
          className="font-mono text-xs font-bold"
          style={{ color: "var(--app-accent)" }}
        >
          {app.size}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {app.downloads.map((dl) => {
          const isDone = downloadedPlatform === dl.platform;
          const isWeb = dl.platform === "Web";
          const isExternal = dl.url.startsWith("http");
          return (
            <a
              key={dl.platform}
              href={dl.url}
              target={isExternal ? "_blank" : undefined}
              rel={isExternal ? "noopener noreferrer" : undefined}
              onClick={(e) => {
                if (!isExternal) e.preventDefault();
                setDownloadedPlatform(dl.platform);
              }}
              data-cursor="magnetic"
              className="flex items-center justify-between gap-3 rounded-xl px-5 py-3.5 font-mono text-xs transition-transform duration-200 hover:-translate-y-0.5"
              style={{
                backgroundColor: isDone
                  ? "var(--app-accent)"
                  : "var(--app-ink)",
                color: "var(--app-bg)",
              }}
            >
              <span>{content.downloadLabels?.[dl.platform] ?? dl.label}</span>
              {isDone ? (
                <Check className="h-4 w-4 shrink-0" />
              ) : isWeb || isExternal ? (
                <ExternalLink className="h-4 w-4 shrink-0" />
              ) : (
                <Download className="h-4 w-4 shrink-0" />
              )}
            </a>
          );
        })}
      </div>

      {downloadedPlatform && (
        <p className="mt-4 font-mono text-xs" style={{ color: "var(--app-accent)" }}>
          ✓{" "}
          {app.downloads.find((d) => d.platform === downloadedPlatform)?.url.startsWith("http")
            ? lang === "ar"
              ? `تم فتح رابط تحميل ${content.name} (${content.platformLabels?.[downloadedPlatform] ?? downloadedPlatform}) في نافذة جديدة.`
              : `Opened ${content.name} (${downloadedPlatform}) download in a new tab.`
            : `${t.modal.prepared} ${downloadedPlatform} — ${content.name}. ${t.modal.connectNote}`}
        </p>
      )}

      <div
        className="mt-6 pt-4 flex items-center gap-2 text-xs"
        style={{
          borderTop: "1px solid var(--app-border)",
          color: "var(--app-muted)",
        }}
      >
        <ShieldCheck className="h-4 w-4 shrink-0" style={{ color: "var(--app-accent)" }} />
        <span>{content.requirements}</span>
      </div>
    </section>
  );
}

function ChangelogSection({ app }: SectionProps) {
  const { lang, t } = useLanguage();
  const content = getLocalizedApp(app, lang);
  return (
    <section>
      <h2
        className="font-mono text-xs uppercase tracking-[0.2em] mb-4"
        style={{ color: "var(--app-accent)" }}
      >
        {t.modal.changelog}
      </h2>
      <div
        className="rounded-2xl p-6 space-y-3 backdrop-blur-md"
        style={{
          backgroundColor: "var(--app-glass, var(--app-surface))",
          border: "1px solid var(--app-border)",
        }}
      >
        {content.changelog.map((entry) => (
          <div
            key={entry.version}
            className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-5 pb-3 last:pb-0 text-sm"
            style={{ borderBottom: "1px solid var(--app-border)" }}
          >
            <span
              className="font-mono text-xs font-bold shrink-0"
              style={{ color: "var(--app-accent)" }}
            >
              {entry.version} · {entry.date}
            </span>
            <span style={{ color: "var(--app-muted)" }}>{entry.notes}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

const SECTION_COMPONENTS: Record<AppSectionId, React.FC<SectionProps>> = {
  hero: HeroVariant,
  "showcase-gallery": ShowcaseGallerySection,
  "interactive-demo": InteractiveDemoSection,
  "feature-bento": FeatureBentoSection,
  benchmarks: BenchmarksSection,
  downloads: DownloadsSection,
  changelog: ChangelogSection,
};

export function AppSectionRenderer({ app, identity }: SectionProps) {
  const { lang, t } = useLanguage();
  const isAr = lang === "ar";
  const content = getLocalizedApp(app, lang);
  const containerRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLElement>(null);
  const [activeAnchor, setActiveAnchor] = useState<string>("app-hero");

  const jumpLinks =
    app.id === "watazawwadu"
      ? [
          { id: "app-hero", label: isAr ? "الرئيسية" : "Overview" },
          { id: "interactive-demo", label: isAr ? "التجربة الحية" : "Live Sandbox" },
          { id: "watazawwadu-gallery", label: isAr ? "الشاشات (15)" : "Screens (15)" },
          { id: "app-features", label: isAr ? "المزايا" : "Features" },
          { id: "app-downloads", label: isAr ? "التحميل" : "Download" },
        ]
      : app.id === "khayal"
        ? [
            { id: "app-hero", label: isAr ? "الرئيسية" : "Overview" },
            { id: "interactive-demo", label: isAr ? "المرسم المباشر" : "Live Canvas" },
            { id: "khayal-gallery", label: isAr ? "الشاشات (14)" : "Screens (14)" },
            { id: "app-features", label: isAr ? "المزايا" : "Features" },
            { id: "app-downloads", label: isAr ? "التحميل" : "Download" },
          ]
        : [];

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const container = containerRef.current;
    if (!container) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".app-section-reveal").forEach((el, i) => {
        if (i === 0) return; // Hero is immediately visible
        gsap.from(el, {
          y: 26,
          opacity: 0,
          duration: 0.7,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true,
          },
        });
      });
    }, containerRef);

    return () => ctx.revert();
  }, [app.id]);

  useEffect(() => {
    if (app.id !== "watazawwadu" && app.id !== "khayal") return;
    const galleryId =
      app.id === "khayal" ? "khayal-gallery" : "watazawwadu-gallery";
    const ids = [
      "app-hero",
      "interactive-demo",
      galleryId,
      "app-features",
      "app-downloads",
    ];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveAnchor(entry.target.id);
          }
        });
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: 0.01 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [app.id]);

  // Stop vertical side rail above the Footer so it never overlaps it
  useEffect(() => {
    if (jumpLinks.length === 0) return;

    const updateRailTop = () => {
      const rail = railRef.current;
      if (!rail) return;
      const railHeight = rail.offsetHeight;
      const centeredTop = Math.max(96, (window.innerHeight - railHeight) / 2);
      const footer = document.getElementById("releases");
      if (footer) {
        const footerTop = footer.getBoundingClientRect().top;
        const maxTop = footerTop - railHeight - 24;
        rail.style.top = `${Math.min(centeredTop, maxTop)}px`;
      } else {
        rail.style.top = `${centeredTop}px`;
      }
    };

    updateRailTop();
    window.addEventListener("scroll", updateRailTop, { passive: true });
    window.addEventListener("resize", updateRailTop);
    return () => {
      window.removeEventListener("scroll", updateRailTop);
      window.removeEventListener("resize", updateRailTop);
    };
  }, [jumpLinks.length]);

  return (
    <div
      ref={containerRef}
      className={`mx-auto max-w-6xl px-6 sm:px-10 space-y-10 ${
        jumpLinks.length > 0 ? "lg:pe-36" : ""
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/#apps"
          data-cursor="magnetic"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] transition-opacity hover:opacity-75"
          style={{ color: "var(--app-ink)" }}
        >
          <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
          <span>{t.apps.all}</span>
        </Link>

        <span
          className="font-mono text-[10px] uppercase tracking-[0.18em]"
          style={{ color: "var(--app-gold, var(--app-muted))" }}
        >
          {app.index} · {content.categoryLabel} · {app.version}
        </span>
      </div>

      {/* Fixed Vertical Floating Side Navigation Rail (clamped above Footer) */}
      {jumpLinks.length > 0 && (
        <nav
          ref={railRef}
          aria-label={isAr ? "أقسام الصفحة" : "Page sections"}
          className="hidden lg:flex fixed end-4 z-30 flex-col gap-1.5 rounded-2xl p-2 backdrop-blur-md shadow-lg"
          style={{
            top: "50%",
            backgroundColor: "var(--app-glass, var(--app-surface))",
            border: "1px solid var(--app-border)",
          }}
        >
          {jumpLinks.map((link) => {
            const isActive = activeAnchor === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => scrollToSection(e, link.id)}
                className="flex items-center gap-2 rounded-xl px-3 py-1.5 font-mono text-[11px] whitespace-nowrap transition-all duration-200"
                style={{
                  backgroundColor: isActive
                    ? "var(--app-accent)"
                    : "transparent",
                  color: isActive ? "var(--app-bg)" : "var(--app-muted)",
                }}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full shrink-0"
                  style={{
                    backgroundColor: isActive
                      ? "var(--app-bg)"
                      : "var(--app-gold, var(--app-accent))",
                    opacity: isActive ? 1 : 0.65,
                  }}
                />
                <span>{link.label}</span>
              </a>
            );
          })}
        </nav>
      )}

      {identity.sections.map((sectionId) => {
        const Component = SECTION_COMPONENTS[sectionId];
        if (!Component) return null;
        return (
          <div key={sectionId} className="app-section-reveal">
            <Component app={app} identity={identity} />
          </div>
        );
      })}
    </div>
  );
}
