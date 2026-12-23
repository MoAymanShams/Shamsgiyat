"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { useFocusTrap } from "@/hooks/useFocusTrap";

interface KhayalScreen {
  id: number;
  src: string;
  arTitle: string;
  enTitle: string;
  arCaption: string;
  enCaption: string;
}

const ALL_KHAYAL_SCREENS: KhayalScreen[] = [
  {
    id: 2,
    src: "/apps/khayal/screen-02.jpg",
    arTitle: "قلم الخط العربي",
    enTitle: "Arabic Calligraphy Nib",
    arCaption: "كتابة حرة بقلم الخط العربي مع التحكم في زاوية السن (45°) ومثبت اليد",
    enCaption: "Natural Arabic calligraphy with 45° nib angle & stroke stabilizer",
  },
  {
    id: 1,
    src: "/apps/khayal/screen-01.jpg",
    arTitle: "واجهة المرسم الكاملة",
    enTitle: "Full Studio Workspace",
    arCaption: "مساحة رسم ورقية قابلة للتمدد مع شريط أدوات جانبي وخصائص دقيقة",
    enCaption: "Expandable linen canvas with toolbars and precision pen inspector",
  },
  {
    id: 12,
    src: "/apps/khayal/screen-12.jpg",
    arTitle: "الرسم المتماثل والمندالا",
    enTitle: "Mandala Symmetry Mode",
    arCaption: "رسم زخارف هندسية متماثلة ثمانية المحاور على الورق الداكن",
    enCaption: "8-axis radial mandala symmetry on dark slate paper",
  },
  {
    id: 10,
    src: "/apps/khayal/screen-10.jpg",
    arTitle: "الفرش الفنية والتأثيرات",
    enTitle: "Artistic Brushes & Textures",
    arCaption: "تجربة الفرش المعدنية والرش السحري والطباشير والألوان المائية",
    enCaption: "Metallic, magic spray, chalk, and watercolor brush strokes",
  },
  {
    id: 7,
    src: "/apps/khayal/screen-07.jpg",
    arTitle: "قائمة الأدوات والفرش (+20)",
    enTitle: "20+ Drawing Tools",
    arCaption: "قائمة شاملة من الأقلام والفرش وأدوات التحديد والقص والقطارة",
    enCaption: "Complete suite of pens, brushes, lasso, eyedropper & fill bucket",
  },
  {
    id: 11,
    src: "/apps/khayal/screen-11.png",
    arTitle: "لوحة الأدوات السريعة",
    enTitle: "Compact Tool Grid",
    arCaption: "تصميم أيقونات واضح للوصول السريع لأدوات الرسم والتكبير والتماثل",
    enCaption: "Clean two-column icon grid for rapid tool switching",
  },
  {
    id: 9,
    src: "/apps/khayal/screen-09.png",
    arTitle: "تخصيص الواجهة ووضع التركيز",
    enTitle: "Workspace & Focus Controls",
    arCaption: "إظهار وإخفاء الأشرطة، التبديل للواجهة المبسطة، وضع التركيز، وجولة تعريفية",
    enCaption: "Toggle toolbars, switch to icon-only mode, focus mode, and guided tour",
  },
  {
    id: 14,
    src: "/apps/khayal/screen-14.jpg",
    arTitle: "المسطرة الهندسية",
    enTitle: "Precision Geometric Ruler",
    arCaption: "مسطرة قابلة للتدوير والالتصاق بالشبكة لرسم خطوط مستقيمة متقنة",
    enCaption: "Rotatable ruler with grid snapping for clean geometric lines",
  },
  {
    id: 3,
    src: "/apps/khayal/screen-03.jpg",
    arTitle: "نظام الطبقات المتقدم",
    enTitle: "Layer Management",
    arCaption: "إضافة ونسخ ودمج وترتيب الطبقات مع شريط شفافية وقفل لكل طبقة",
    enCaption: "Add, duplicate, merge, lock, and adjust opacity per layer",
  },
  {
    id: 8,
    src: "/apps/khayal/screen-08.png",
    arTitle: "شريط الطبقات الأفقي",
    enTitle: "Compact Layer Modal",
    arCaption: "نافذة طبقات أفقية سريعة للتحكم في الشفافية وإضافة وحذف الطبقات",
    enCaption: "Horizontal layer bar for quick opacity, lock, and stack actions",
  },
  {
    id: 4,
    src: "/apps/khayal/screen-04.png",
    arTitle: "مكتبة القصاصات والصور",
    enTitle: "Clipart & Stamp Library",
    arCaption: "قصاصات جاهزة (أشجار، قلاع، حيوانات، مركبات) مصنفة حسب الفئة",
    enCaption: "Categorized stamps ready for scene building and coloring",
  },
  {
    id: 13,
    src: "/apps/khayal/screen-13.jpg",
    arTitle: "إدراج وتلوين القصاصات",
    enTitle: "Stamp & Bucket Coloring",
    arCaption: "إضافة القصاصات إلى اللوحة وتلوينها بدلو الألوان بدقة عالية",
    enCaption: "Place stamps onto the canvas and color them with flood fill",
  },
  {
    id: 5,
    src: "/apps/khayal/screen-05.png",
    arTitle: "10 ثيمات مدمجة للمرسم",
    enTitle: "10 Built-in Studio Themes",
    arCaption: "5 ثيمات داكنة (ليل ذهبي، بحر ليلي...) و5 فاتحة (كتّان دافئ، ندى أخضر...)",
    enCaption: "5 dark and 5 light curated studio themes",
  },
  {
    id: 6,
    src: "/apps/khayal/screen-06.jpg",
    arTitle: "قائمة التصدير وفيديو التايم لابس",
    enTitle: "Export & Timelapse Menu",
    arCaption: "تصدير PNG/JPEG/WebP/SVG (فيكتور) مع تسجيل فيديو الرسم",
    enCaption: "Export PNG, JPEG, WebP, vector SVG, and timelapse video",
  },
];

const KHAYAL_CHAPTERS = [
  {
    id: "calligraphy",
    arLabel: "01 · الخط والمرسم",
    enLabel: "01 · Calligraphy & Studio",
    screenIds: [2, 1],
  },
  {
    id: "brushes",
    arLabel: "02 · الفرش والمندالا",
    enLabel: "02 · Brushes & Mandala",
    screenIds: [12, 10, 14],
  },
  {
    id: "tools",
    arLabel: "03 · الأدوات والواجهات",
    enLabel: "03 · Tools & Modes",
    screenIds: [7, 11, 9],
  },
  {
    id: "layers",
    arLabel: "04 · الطبقات والقصاصات",
    enLabel: "04 · Layers & Stamps",
    screenIds: [3, 4, 13],
  },
  {
    id: "themes",
    arLabel: "05 · الثيمات والتصدير",
    enLabel: "05 · Themes & Export",
    screenIds: [5, 6, 8],
  },
];

export function KhayalGallery() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const [activeChapterId, setActiveChapterId] = useState("calligraphy");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const lightboxRef = useRef<HTMLDivElement>(null);

  useFocusTrap(lightboxRef, lightboxIdx !== null);

  const activeChapter =
    KHAYAL_CHAPTERS.find((c) => c.id === activeChapterId) ?? KHAYAL_CHAPTERS[0];
  const chapterScreens = activeChapter.screenIds
    .map((id) => ALL_KHAYAL_SCREENS.find((s) => s.id === id))
    .filter((s): s is KhayalScreen => Boolean(s));

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxIdx(null);
      } else if (e.key === "ArrowRight") {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % ALL_KHAYAL_SCREENS.length
        );
      } else if (e.key === "ArrowLeft") {
        setLightboxIdx((prev) =>
          prev === null
            ? null
            : (prev - 1 + ALL_KHAYAL_SCREENS.length) % ALL_KHAYAL_SCREENS.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIdx]);

  const openLightboxForId = (id: number) => {
    const idx = ALL_KHAYAL_SCREENS.findIndex((s) => s.id === id);
    if (idx >= 0) setLightboxIdx(idx);
  };

  return (
    <>
    <section
      id="khayal-gallery"
      className="scroll-mt-24 rounded-3xl p-6 sm:p-10 space-y-8 backdrop-blur-md"
      style={{
        backgroundColor: "var(--app-glass, var(--app-surface))",
        border: "1px solid var(--app-border)",
      }}
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <p
            className="font-mono text-xs uppercase tracking-[0.18em]"
            style={{ color: "var(--app-gold, var(--app-accent))" }}
          >
            {isAr
              ? "جولة داخل مرسم خيال · 14 لقطة حقيقية"
              : "Inside Khayal Studio · 14 Real Screenshots"}
          </p>
          <h2
            className="mt-2 text-3xl sm:text-4xl font-medium"
            style={{ fontFamily: "var(--app-font-display)" }}
          >
            {isAr
              ? "استكشف أدوات ولوحات خيال"
              : "Explore Khayal's Tools & Themes"}
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {KHAYAL_CHAPTERS.map((chapter) => {
            const active = chapter.id === activeChapterId;
            return (
              <button
                key={chapter.id}
                type="button"
                onClick={() => setActiveChapterId(chapter.id)}
                className="rounded-full px-3.5 py-1.5 font-mono text-xs transition-all cursor-pointer"
                style={{
                  backgroundColor: active
                    ? "var(--app-accent)"
                    : "var(--app-bg)",
                  color: active ? "var(--app-bg)" : "var(--app-ink)",
                  border: "1px solid var(--app-border)",
                }}
              >
                {isAr ? chapter.arLabel : chapter.enLabel}
              </button>
            );
          })}
        </div>
      </div>

      <div
        className={`grid grid-cols-1 gap-6 ${
          chapterScreens.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3"
        }`}
      >
        {chapterScreens.map((screen) => (
          <button
            key={screen.id}
            type="button"
            onClick={() => openLightboxForId(screen.id)}
            className="group text-start rounded-2xl p-4 transition-transform duration-300 hover:-translate-y-1 cursor-pointer flex flex-col justify-between"
            style={{
              backgroundColor: "var(--app-bg)",
              border: "1px solid var(--app-border)",
            }}
          >
            <div
              className="relative overflow-hidden rounded-xl aspect-[16/10] w-full flex items-center justify-center"
              style={{
                border: "1px solid var(--app-border)",
                backgroundColor: "#0B1320",
              }}
            >
              <Image
                src={screen.src}
                alt={isAr ? screen.arTitle : screen.enTitle}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-contain transition-transform duration-500 group-hover:scale-[1.02]"
              />
              <span
                className="absolute bottom-2.5 end-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                style={{
                  backgroundColor: "var(--app-bg)",
                  color: "var(--app-accent)",
                  border: "1px solid var(--app-border)",
                }}
              >
                <Expand className="h-3.5 w-3.5" />
              </span>
            </div>

            <div className="mt-4">
              <h3
                className="text-lg font-medium"
                style={{ fontFamily: "var(--app-font-display)" }}
              >
                {isAr ? screen.arTitle : screen.enTitle}
              </h3>
              <p
                className="mt-1 text-xs leading-relaxed"
                style={{ color: "var(--app-muted)" }}
              >
                {isAr ? screen.arCaption : screen.enCaption}
              </p>
            </div>
          </button>
        ))}
      </div>

      {/* 14-Screen Filmstrip */}
      <div
        className="pt-6 space-y-3"
        style={{ borderTop: "1px solid var(--app-border)" }}
      >
        <div className="flex items-center justify-between">
          <span
            className="font-mono text-[11px] uppercase tracking-[0.16em]"
            style={{ color: "var(--app-muted)" }}
          >
            {isAr
              ? "جميع اللقطات الحقيقية (اضغط للتكبير)"
              : "All 14 Screenshots (Click to Inspect)"}
          </span>
          <span
            className="font-mono text-[11px]"
            style={{ color: "var(--app-accent)" }}
          >
            14 / 14
          </span>
        </div>

        <div className="flex gap-3 overflow-x-auto pb-2">
          {ALL_KHAYAL_SCREENS.map((screen, idx) => (
            <button
              key={screen.id}
              type="button"
              onClick={() => setLightboxIdx(idx)}
              aria-label={isAr ? screen.arTitle : screen.enTitle}
              className="shrink-0 w-28 rounded-xl overflow-hidden transition-transform hover:scale-105 cursor-pointer"
              style={{
                border: "1px solid var(--app-border)",
                backgroundColor: "#0B1320",
              }}
            >
              <div className="relative w-full aspect-[16/10]">
                <Image
                  src={screen.src}
                  alt={isAr ? screen.arTitle : screen.enTitle}
                  fill
                  sizes="112px"
                  className="object-cover"
                />
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>

      {/* Lightbox Modal (portaled to app-theme-root for true full-viewport overlay) */}
      {lightboxIdx !== null &&
        ALL_KHAYAL_SCREENS[lightboxIdx] &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={lightboxRef}
            role="dialog"
            aria-modal="true"
            aria-label={
              isAr
                ? ALL_KHAYAL_SCREENS[lightboxIdx].arTitle
                : ALL_KHAYAL_SCREENS[lightboxIdx].enTitle
            }
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/85 backdrop-blur-md px-14 sm:px-20 py-8"
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx(null);
              }}
              aria-label={isAr ? "إغلاق المعاينة" : "Close preview"}
              className="fixed top-5 end-5 sm:top-8 sm:end-8 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full cursor-pointer transition-transform hover:scale-105"
              style={{
                backgroundColor: "rgba(15, 26, 43, 0.9)",
                color: "#F4F1EA",
                border: "1px solid rgba(240, 198, 116, 0.45)",
              }}
            >
              <X className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx(
                  isAr
                    ? (lightboxIdx + 1) % ALL_KHAYAL_SCREENS.length
                    : (lightboxIdx - 1 + ALL_KHAYAL_SCREENS.length) %
                        ALL_KHAYAL_SCREENS.length
                );
              }}
              aria-label={isAr ? "التالي" : "Previous"}
              className="fixed top-1/2 -translate-y-1/2 left-3 sm:left-8 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full cursor-pointer transition-transform hover:scale-105"
              style={{
                backgroundColor: "rgba(15, 26, 43, 0.9)",
                color: "#F4F1EA",
                border: "1px solid rgba(240, 198, 116, 0.45)",
              }}
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx(
                  isAr
                    ? (lightboxIdx - 1 + ALL_KHAYAL_SCREENS.length) %
                        ALL_KHAYAL_SCREENS.length
                    : (lightboxIdx + 1) % ALL_KHAYAL_SCREENS.length
                );
              }}
              aria-label={isAr ? "السابق" : "Next"}
              className="fixed top-1/2 -translate-y-1/2 right-3 sm:right-8 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full cursor-pointer transition-transform hover:scale-105"
              style={{
                backgroundColor: "rgba(15, 26, 43, 0.9)",
                color: "#F4F1EA",
                border: "1px solid rgba(240, 198, 116, 0.45)",
              }}
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex flex-col items-center max-w-4xl w-full"
            >
              <div
                className="relative overflow-hidden rounded-2xl w-[90vw] max-w-4xl h-[73vh] shadow-2xl bg-[#0B1320]"
                style={{ border: "2px solid var(--app-accent)" }}
              >
                <Image
                  src={ALL_KHAYAL_SCREENS[lightboxIdx].src}
                  alt={
                    isAr
                      ? ALL_KHAYAL_SCREENS[lightboxIdx].arTitle
                      : ALL_KHAYAL_SCREENS[lightboxIdx].enTitle
                  }
                  fill
                  sizes="90vw"
                  className="object-contain"
                />
              </div>

            <div className="mt-4 text-center">
              <p
                className="text-base font-medium"
                style={{
                  color: "#F4F1EA",
                  fontFamily: "var(--app-font-display)",
                }}
              >
                {isAr
                  ? ALL_KHAYAL_SCREENS[lightboxIdx].arTitle
                  : ALL_KHAYAL_SCREENS[lightboxIdx].enTitle}
              </p>
              <p
                className="text-xs mt-1"
                style={{ color: "rgba(244, 241, 234, 0.8)" }}
              >
                {isAr
                  ? ALL_KHAYAL_SCREENS[lightboxIdx].arCaption
                  : ALL_KHAYAL_SCREENS[lightboxIdx].enCaption}
              </p>
            </div>
          </div>
        </div>,
          document.getElementById("app-theme-root") ?? document.body
        )}
    </>
  );
}
