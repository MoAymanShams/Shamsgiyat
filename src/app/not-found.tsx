"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Shuffle } from "lucide-react";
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

function SolarIllustration({ id }: { id: VariantId }) {
  const strokeMuted = "currentColor";
  const accent = "#DC6B41";

  switch (id) {
    case "horizon":
      return (
        <svg viewBox="0 0 220 120" className="mx-auto h-28 w-52 text-ink-3" aria-hidden="true">
          <circle cx="110" cy="84" r="52" fill="none" stroke={strokeMuted} strokeOpacity="0.22" strokeWidth="1" />
          <circle cx="110" cy="84" r="74" fill="none" stroke={strokeMuted} strokeOpacity="0.14" strokeWidth="1" />
          <clipPath id="horizon-clip">
            <rect x="0" y="0" width="220" height="84" />
          </clipPath>
          <circle cx="110" cy="84" r="30" fill={accent} fillOpacity="0.9" clipPath="url(#horizon-clip)" />
          <line x1="20" y1="84" x2="200" y2="84" stroke={strokeMuted} strokeOpacity="0.55" strokeWidth="1.25" />
          <line x1="48" y1="96" x2="172" y2="96" stroke={strokeMuted} strokeOpacity="0.22" strokeWidth="1" />
          <line x1="76" y1="106" x2="144" y2="106" stroke={strokeMuted} strokeOpacity="0.14" strokeWidth="1" />
        </svg>
      );

    case "eclipse":
      return (
        <svg viewBox="0 0 220 120" className="mx-auto h-28 w-52 text-ink-3" aria-hidden="true">
          <circle cx="110" cy="60" r="46" fill="none" stroke={accent} strokeOpacity="0.2" strokeWidth="1" />
          <circle cx="110" cy="60" r="32" fill={accent} fillOpacity="0.92" />
          <circle cx="122" cy="54" r="30" fill="var(--surface-page)" />
          <circle cx="122" cy="54" r="30" fill="none" stroke={strokeMuted} strokeOpacity="0.25" strokeWidth="1" />
          <circle cx="62" cy="40" r="2" fill={accent} fillOpacity="0.7" />
        </svg>
      );

    case "sundial":
      return (
        <svg viewBox="0 0 220 120" className="mx-auto h-28 w-52 text-ink-3" aria-hidden="true">
          <path d="M36 92 A74 74 0 0 1 184 92" fill="none" stroke={strokeMuted} strokeOpacity="0.4" strokeWidth="1.25" />
          <path d="M58 92 A52 52 0 0 1 162 92" fill="none" stroke={strokeMuted} strokeOpacity="0.2" strokeWidth="1" strokeDasharray="3 5" />
          {[0, 30, 60, 90, 120, 150, 180].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const x1 = 110 + Math.cos(Math.PI - rad) * 66;
            const y1 = 92 - Math.sin(rad) * 66;
            const x2 = 110 + Math.cos(Math.PI - rad) * 74;
            const y2 = 92 - Math.sin(rad) * 74;
            return (
              <line
                key={deg}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={strokeMuted}
                strokeOpacity="0.45"
                strokeWidth="1"
              />
            );
          })}
          <line x1="110" y1="92" x2="174" y2="34" stroke={accent} strokeWidth="1.75" strokeDasharray="4 4" />
          <circle cx="110" cy="92" r="4" fill={accent} />
          <circle cx="174" cy="34" r="3" fill={accent} fillOpacity="0.7" />
        </svg>
      );

    case "flare":
      return (
        <svg viewBox="0 0 220 120" className="mx-auto h-28 w-52 text-ink-3" aria-hidden="true">
          <circle cx="110" cy="60" r="50" fill="none" stroke={accent} strokeOpacity="0.28" strokeWidth="1" strokeDasharray="4 8" />
          <circle cx="110" cy="60" r="36" fill="none" stroke={strokeMuted} strokeOpacity="0.35" strokeWidth="1" strokeDasharray="10 6 2 6" />
          <circle cx="110" cy="60" r="22" fill={accent} fillOpacity="0.88" />
          <line x1="30" y1="60" x2="66" y2="60" stroke={accent} strokeOpacity="0.45" strokeWidth="1" strokeDasharray="3 4" />
          <line x1="154" y1="60" x2="190" y2="60" stroke={accent} strokeOpacity="0.45" strokeWidth="1" strokeDasharray="3 4" />
        </svg>
      );

    case "orbit":
      return (
        <svg viewBox="0 0 220 120" className="mx-auto h-28 w-52 text-ink-3" aria-hidden="true">
          <ellipse cx="110" cy="60" rx="84" ry="30" transform="rotate(-14 110 60)" fill="none" stroke={strokeMuted} strokeOpacity="0.35" strokeWidth="1.1" />
          <ellipse cx="110" cy="60" rx="54" ry="18" transform="rotate(-14 110 60)" fill="none" stroke={strokeMuted} strokeOpacity="0.2" strokeWidth="1" strokeDasharray="3 4" />
          <circle cx="110" cy="60" r="14" fill={accent} fillOpacity="0.92" />
          <circle cx="186" cy="40" r="4.5" fill={accent} />
          <circle cx="186" cy="40" r="9" fill="none" stroke={accent} strokeOpacity="0.35" strokeWidth="1" />
        </svg>
      );

    case "astrolabe":
      return (
        <svg viewBox="0 0 220 120" className="mx-auto h-28 w-52 text-ink-3" aria-hidden="true">
          <circle cx="110" cy="60" r="46" fill="none" stroke={strokeMuted} strokeOpacity="0.42" strokeWidth="1.15" />
          <circle cx="110" cy="60" r="32" fill="none" stroke={strokeMuted} strokeOpacity="0.25" strokeWidth="1" />
          <ellipse cx="110" cy="60" rx="46" ry="18" fill="none" stroke={strokeMuted} strokeOpacity="0.25" strokeWidth="1" />
          <ellipse cx="110" cy="60" rx="18" ry="46" fill="none" stroke={strokeMuted} strokeOpacity="0.25" strokeWidth="1" />
          <line x1="56" y1="60" x2="164" y2="60" stroke={strokeMuted} strokeOpacity="0.28" strokeWidth="1" />
          <line x1="110" y1="8" x2="110" y2="112" stroke={strokeMuted} strokeOpacity="0.28" strokeWidth="1" />
          <circle cx="110" cy="60" r="4" fill={accent} fillOpacity="0.9" />
          <circle cx="164" cy="28" r="3.5" fill={accent} />
          <circle cx="164" cy="28" r="8" fill="none" stroke={accent} strokeOpacity="0.4" strokeWidth="1" strokeDasharray="2 3" />
        </svg>
      );
  }
}

export default function NotFound() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const BackIcon = isAr ? ArrowRight : ArrowLeft;
  const [variantIdx, setVariantIdx] = useState(0);

  // Pick a random variant on client mount (deterministic SSR avoids hydration mismatch)
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setVariantIdx(Math.floor(Math.random() * VARIANTS.length));
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const variant = VARIANTS[variantIdx] ?? VARIANTS[0];

  const handleNext = () => {
    setVariantIdx((prev) => (prev + 1) % VARIANTS.length);
  };

  return (
    <main
      id="main-content"
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-page px-6 py-20 text-center text-ink"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 h-[420px] w-[420px] -translate-x-1/2 rounded-full opacity-20 blur-3xl"
        style={{
          background: "radial-gradient(circle, #dc6b41 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 w-full max-w-xl rounded-3xl border border-hairline bg-card p-8 backdrop-blur-sm sm:p-12">
        <div className="mb-4">
          <SolarIllustration id={variant.id} />
        </div>

        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-terracotta">
          404 · {isAr ? variant.arLabel : variant.enLabel}
        </p>

        <h1 className="mt-4 font-serif text-3xl font-medium leading-snug tracking-tight text-ink sm:text-4xl">
          {isAr ? variant.arTitle : variant.enTitle}
        </h1>

        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-ink-2 sm:text-base">
          {isAr ? variant.arDesc : variant.enDesc}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-[var(--btn-primary-bg)] px-6 py-3 text-sm font-medium text-[var(--btn-primary-fg)] transition-opacity hover:opacity-90"
          >
            <BackIcon className="h-4 w-4" aria-hidden="true" />
            {isAr ? "العودة للرئيسية" : "Back to home"}
          </Link>

          <Link
            href="/support"
            className="inline-flex items-center rounded-full border border-hairline bg-elevated px-6 py-3 text-sm font-medium text-ink transition-colors hover:border-terracotta hover:text-terracotta"
          >
            {isAr ? "تواصل مع الدعم" : "Contact support"}
          </Link>
        </div>

        {/* Subtle variant switcher */}
        <div className="mt-8 border-t border-hairline pt-5">
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {VARIANTS.map((item, idx) => {
              const active = idx === variantIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setVariantIdx(idx)}
                  className={`rounded-full px-2.5 py-1 font-mono text-[10px] transition-colors cursor-pointer ${
                    active
                      ? "bg-terracotta/15 text-terracotta border border-terracotta/40"
                      : "text-ink-3 hover:text-ink border border-transparent"
                  }`}
                >
                  {isAr ? item.arLabel : item.enLabel}
                </button>
              );
            })}
            <button
              type="button"
              onClick={handleNext}
              aria-label={isAr ? "عرض مشهد آخر" : "Switch scene"}
              className="ms-1 inline-flex h-6 w-6 items-center justify-center rounded-full border border-hairline text-ink-3 transition-colors hover:border-terracotta hover:text-terracotta cursor-pointer"
            >
              <Shuffle className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
