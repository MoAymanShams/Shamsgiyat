"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { useFocusTrap } from "@/hooks/useFocusTrap";

interface ScreenItem {
  id: number;
  src: string;
  arTitle: string;
  enTitle: string;
  arCaption: string;
  enCaption: string;
}

const ALL_SCREENS: ScreenItem[] = [
  {
    id: 5,
    src: "/apps/watazawwadu/screen-05.jpeg",
    arTitle: "بطاقة اليوم والتقويم الثلاثي",
    enTitle: "Daily Clock & Tri-Calendar",
    arCaption: "الساعة الرقمية، التاريخ الهجري والميلادي والقبطي، والعد التنازلي للصلاة القادمة",
    enCaption: "Digital clock, Hijri/Gregorian/Coptic dates, and live countdown to Fajr",
  },
  {
    id: 1,
    src: "/apps/watazawwadu/screen-01.jpeg",
    arTitle: "مواقيت الصلاة وترتيب البطاقات",
    enTitle: "Prayer Times & Custom Hub",
    arCaption: "شبكة مواقيت الصلوات الست مع إمكانية إعادة ترتيب بطاقات الذكر والعبادة",
    enCaption: "Six daily prayer cards with reorderable worship & dhikr shortcuts",
  },
  {
    id: 6,
    src: "/apps/watazawwadu/screen-06.jpeg",
    arTitle: "فهرس السور القرآنية",
    enTitle: "Quran Surah Index",
    arCaption: "تنقل سريع بين السور، المفضلة، البحث، والاستماع الصوتي",
    enCaption: "Fast navigation across all Surahs, bookmarks, search, and audio",
  },
  {
    id: 7,
    src: "/apps/watazawwadu/screen-07.jpeg",
    arTitle: "المصحف بالرسم العثماني",
    enTitle: "Uthmani Hafs Mushaf",
    arCaption: "صفحة مصحف برواية حفص عن عاصم على خلفية ورقية دافئة مريحة للعين",
    enCaption: "Crisp Uthmani Hafs script on warm, distraction-free parchment paper",
  },
  {
    id: 10,
    src: "/apps/watazawwadu/screen-10.jpeg",
    arTitle: "الختمة الشخصية والجماعية",
    enTitle: "Personal & Group Khatmahs",
    arCaption: "متابعة الورد اليومي من 604 صفحة أو إدارة ختمة جماعية لـ 30 جزءاً",
    enCaption: "Track your daily 604-page Wird or coordinate 30-Juz group Khatmahs",
  },
  {
    id: 11,
    src: "/apps/watazawwadu/screen-11.jpeg",
    arTitle: "توزيع أجزاء الختمة الجماعية",
    enTitle: "Group Juz Distribution",
    arCaption: "لوحة متابعة الأجزاء المسندة، المشاركين، وسجل الإتمام الأسبوعي",
    enCaption: "Real-time overview of assigned Juz parts, participants, and logs",
  },
  {
    id: 12,
    src: "/apps/watazawwadu/screen-12.jpeg",
    arTitle: "جدول المشاركين في الختمة",
    enTitle: "Participant Assignments",
    arCaption: "عرض واضح لنصيب كل مشارك من الأجزاء وحالة القراءة",
    enCaption: "Clear per-participant Juz assignments and reading status",
  },
  {
    id: 2,
    src: "/apps/watazawwadu/screen-02.jpeg",
    arTitle: "مكتبة الأذكار والأدعية",
    enTitle: "Adhkar & Dua Library",
    arCaption: "أذكار الصباح والمساء، الرقية الشرعية، الأذكار المسموعة، والمفضلة",
    enCaption: "Morning & evening Adhkar, Ruqyah, offline audio, and favorites",
  },
  {
    id: 14,
    src: "/apps/watazawwadu/screen-14.jpeg",
    arTitle: "قارئ الذكر ومسبحة اللؤلؤ",
    enTitle: "Dhikr Reader & Pearl Tasbih",
    arCaption: "عداد تسبيح تفاعلي بحبات اللؤلؤ، الدليل والشرح، والتحكم في حجم الخط",
    enCaption: "Tactile pearl Tasbih counter, source hadith notes, and font controls",
  },
  {
    id: 3,
    src: "/apps/watazawwadu/screen-03.jpeg",
    arTitle: "الأذان بأصوات كبار المؤذنين",
    enTitle: "Multi-Muezzin Adhan Alerts",
    arCaption: "اختيار الأذان المختصر أو الكامل بصوت المنشاوي ونصر الدين طوبار",
    enCaption: "Select muezzin voices including El-Minshawi and Nasr El-Din Tobar",
  },
  {
    id: 4,
    src: "/apps/watazawwadu/screen-04.jpeg",
    arTitle: "تنبيه السحور وصيام التطوع",
    enTitle: "Suhoor & Fasting Reminders",
    arCaption: "تنبيه السحور في رمضان وتذكير بصيام الاثنين والخميس والأيام البيض",
    enCaption: "Ramadan Suhoor alarms and Monday/Thursday voluntary fasting alerts",
  },
  {
    id: 13,
    src: "/apps/watazawwadu/screen-13.jpeg",
    arTitle: "الوضع الصامت الذكي والصلاحيات",
    enTitle: "Smart Auto-Silence",
    arCaption: "كتم الصوت تلقائياً بعد الأذان، أو عند قلب الهاتف، أو بزر الصوت",
    enCaption: "Auto-silence after Adhan, on phone flip, or via volume button",
  },
  {
    id: 15,
    src: "/apps/watazawwadu/screen-15.jpeg",
    arTitle: "بوصلة القبلة التفاعلية",
    enTitle: "Interactive Qibla Compass",
    arCaption: "توجيه دقيق نحو الكعبة المشرفة بالدرجات مع مؤشر اتجاه الهاتف",
    enCaption: "Precision Qibla degree guidance with live phone orientation marker",
  },
  {
    id: 8,
    src: "/apps/watazawwadu/screen-08.jpeg",
    arTitle: "تخصيص شامل للتطبيق",
    enTitle: "Deep Personalization",
    arCaption: "التحكم في شكل الأرقام، الساعة، الثيمات، الإشعارات، وتعديل الأذكار",
    enCaption: "Customize numerals, clock style, themes, notifications, and Adhkar",
  },
  {
    id: 9,
    src: "/apps/watazawwadu/screen-09.jpeg",
    arTitle: "عن وتزودوا",
    enTitle: "About Watazawwadu",
    arCaption: "تطبيق متكامل يعمل بدون إنترنت — تصميم وتنفيذ أيمن شمس الدين",
    enCaption: "Offline-first Islamic companion crafted by Shamsgiyat",
  },
];

interface Chapter {
  id: string;
  arLabel: string;
  enLabel: string;
  screenIds: number[];
}

const CHAPTERS: Chapter[] = [
  {
    id: "daily",
    arLabel: "01 · اليومية والصلاة",
    enLabel: "01 · Daily Hub",
    screenIds: [5, 1],
  },
  {
    id: "mushaf",
    arLabel: "02 · المصحف العثماني",
    enLabel: "02 · Uthmani Mushaf",
    screenIds: [6, 7],
  },
  {
    id: "khatmah",
    arLabel: "03 · الختمات الجماعية",
    enLabel: "03 · Khatmahs",
    screenIds: [10, 11, 12],
  },
  {
    id: "adhkar",
    arLabel: "04 · الذكر والمسبحة",
    enLabel: "04 · Adhkar & Tasbih",
    screenIds: [2, 14],
  },
  {
    id: "adhan",
    arLabel: "05 · الأذان والصامت الذكي",
    enLabel: "05 · Adhan & Silence",
    screenIds: [3, 4, 13],
  },
  {
    id: "qibla",
    arLabel: "06 · القبلة والإعدادات",
    enLabel: "06 · Qibla & Settings",
    screenIds: [15, 8, 9],
  },
];

export function WatazawwaduGallery() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const [activeChapterId, setActiveChapterId] = useState<string>("daily");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const lightboxRef = useRef<HTMLDivElement>(null);

  useFocusTrap(lightboxRef, lightboxIdx !== null);

  const activeChapter =
    CHAPTERS.find((c) => c.id === activeChapterId) ?? CHAPTERS[0];
  const chapterScreens = activeChapter.screenIds
    .map((id) => ALL_SCREENS.find((s) => s.id === id))
    .filter((s): s is ScreenItem => Boolean(s));

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxIdx(null);
      } else if (e.key === "ArrowRight") {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % ALL_SCREENS.length
        );
      } else if (e.key === "ArrowLeft") {
        setLightboxIdx((prev) =>
          prev === null
            ? null
            : (prev - 1 + ALL_SCREENS.length) % ALL_SCREENS.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIdx]);

  const openLightboxForId = (id: number) => {
    const idx = ALL_SCREENS.findIndex((s) => s.id === id);
    if (idx >= 0) setLightboxIdx(idx);
  };

  return (
    <>
    <section
      id="watazawwadu-gallery"
      className="scroll-mt-24 rounded-3xl p-6 sm:p-10 space-y-8 backdrop-blur-md"
      style={{
        backgroundColor: "var(--app-glass, var(--app-surface))",
        border: "1px solid var(--app-border)",
      }}
    >
      {/* Header + Chapter Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <p
            className="font-mono text-xs uppercase tracking-[0.18em]"
            style={{ color: "var(--app-gold, var(--app-accent))" }}
          >
            {isAr
              ? "جولة حية داخل التطبيق · 15 شاشة حقيقية"
              : "Live App Walkthrough · 15 Real Screens"}
          </p>
          <h2
            className="mt-2 text-3xl sm:text-4xl font-medium"
            style={{ fontFamily: "var(--app-font-display)" }}
          >
            {isAr
              ? "استكشف واجهات وَتَزَوَّدُوا"
              : "Explore Every Screen of Watazawwadu"}
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {CHAPTERS.map((chapter) => {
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

      {/* Active Chapter Phone Mockups */}
      <div
        className={`grid grid-cols-1 gap-6 ${
          chapterScreens.length === 2
            ? "md:grid-cols-2 max-w-4xl mx-auto"
            : "md:grid-cols-3"
        }`}
      >
        {chapterScreens.map((screen) => (
          <button
            key={screen.id}
            type="button"
            onClick={() => openLightboxForId(screen.id)}
            className="group text-start rounded-3xl p-4 transition-transform duration-300 hover:-translate-y-1 cursor-pointer"
            style={{
              backgroundColor: "var(--app-bg)",
              border: "1px solid var(--app-border)",
            }}
          >
            <div
              className="relative overflow-hidden rounded-[22px] aspect-[9/19.5] shadow-xl"
              style={{
                border: "2px solid var(--app-border)",
                backgroundColor: "#19111B",
              }}
            >
              <Image
                src={screen.src}
                alt={isAr ? screen.arTitle : screen.enTitle}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
              />
              <span
                className="absolute bottom-3 end-3 inline-flex h-8 w-8 items-center justify-center rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                style={{
                  backgroundColor: "var(--app-bg)",
                  color: "var(--app-accent)",
                  border: "1px solid var(--app-border)",
                }}
              >
                <Expand className="h-3.5 w-3.5" />
              </span>
            </div>

            <div className="mt-4 px-1">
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

      {/* Complete 15-Screen Filmstrip */}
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
              : "All 15 Screenshots (Click to Inspect)"}
          </span>
          <span
            className="font-mono text-[11px]"
            style={{ color: "var(--app-accent)" }}
          >
            15 / 15
          </span>
        </div>

        <div className="flex gap-3 overflow-x-auto pb-2">
          {ALL_SCREENS.map((screen, idx) => (
            <button
              key={screen.id}
              type="button"
              onClick={() => setLightboxIdx(idx)}
              aria-label={isAr ? screen.arTitle : screen.enTitle}
              className="shrink-0 w-20 rounded-xl overflow-hidden transition-transform hover:scale-105 cursor-pointer"
              style={{
                border: "1px solid var(--app-border)",
                backgroundColor: "var(--app-bg)",
              }}
            >
              <div className="relative w-full aspect-[9/19.5]">
                <Image
                  src={screen.src}
                  alt={isAr ? screen.arTitle : screen.enTitle}
                  fill
                  sizes="80px"
                  className="object-cover object-top"
                />
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>

      {/* Lightbox Modal (portaled to app-theme-root for true full-viewport overlay) */}
      {lightboxIdx !== null &&
        ALL_SCREENS[lightboxIdx] &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={lightboxRef}
            role="dialog"
            aria-modal="true"
            aria-label={
              isAr
                ? ALL_SCREENS[lightboxIdx].arTitle
                : ALL_SCREENS[lightboxIdx].enTitle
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
                backgroundColor: "rgba(24, 18, 28, 0.9)",
                color: "#FAF4E8",
                border: "1px solid rgba(230, 198, 126, 0.45)",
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
                    ? (lightboxIdx + 1) % ALL_SCREENS.length
                    : (lightboxIdx - 1 + ALL_SCREENS.length) % ALL_SCREENS.length
                );
              }}
              aria-label={isAr ? "التالي" : "Previous"}
              className="fixed top-1/2 -translate-y-1/2 left-3 sm:left-8 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full cursor-pointer transition-transform hover:scale-105"
              style={{
                backgroundColor: "rgba(24, 18, 28, 0.9)",
                color: "#FAF4E8",
                border: "1px solid rgba(230, 198, 126, 0.45)",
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
                    ? (lightboxIdx - 1 + ALL_SCREENS.length) % ALL_SCREENS.length
                    : (lightboxIdx + 1) % ALL_SCREENS.length
                );
              }}
              aria-label={isAr ? "السابق" : "Next"}
              className="fixed top-1/2 -translate-y-1/2 right-3 sm:right-8 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full cursor-pointer transition-transform hover:scale-105"
              style={{
                backgroundColor: "rgba(24, 18, 28, 0.9)",
                color: "#FAF4E8",
                border: "1px solid rgba(230, 198, 126, 0.45)",
              }}
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex flex-col items-center max-w-md w-full"
            >
              <div
                className="relative overflow-hidden rounded-[26px] w-[min(360px,85vw)] aspect-[9/19.5] max-h-[73vh] shadow-2xl"
                style={{ border: "2px solid var(--app-accent)" }}
              >
                <Image
                  src={ALL_SCREENS[lightboxIdx].src}
                  alt={
                    isAr
                      ? ALL_SCREENS[lightboxIdx].arTitle
                      : ALL_SCREENS[lightboxIdx].enTitle
                  }
                  fill
                  sizes="360px"
                  className="object-contain"
                />
              </div>

            <div className="mt-4 text-center">
              <p
                className="text-base font-medium"
                style={{
                  color: "#FAF4E8",
                  fontFamily: "var(--app-font-display)",
                }}
              >
                {isAr
                  ? ALL_SCREENS[lightboxIdx].arTitle
                  : ALL_SCREENS[lightboxIdx].enTitle}
              </p>
              <p
                className="text-xs mt-1"
                style={{ color: "rgba(250, 244, 232, 0.8)" }}
              >
                {isAr
                  ? ALL_SCREENS[lightboxIdx].arCaption
                  : ALL_SCREENS[lightboxIdx].enCaption}
              </p>
            </div>
          </div>
        </div>,
          document.getElementById("app-theme-root") ?? document.body
        )}
    </>
  );
}
