"use client";

import { useEffect, useState } from "react";
import { LocalizedLink as Link } from "@/components/LocalizedLink";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import type { NotFoundVariant } from "@/components/not-found/types";
import { HorizonScene } from "@/components/not-found/HorizonScene";
import { EclipseOrbitalScene } from "@/components/not-found/EclipseOrbitalScene";
import { SundialScene } from "@/components/not-found/SundialScene";
import { FlareScene } from "@/components/not-found/FlareScene";
import { OrbitScene } from "@/components/not-found/OrbitScene";
import { AstrolabeScene } from "@/components/not-found/AstrolabeScene";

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

  // Hidden keyboard shortcut (Shift+Arrow or R) to cycle scenes without any visible switcher UI
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" && e.shiftKey) {
        setVariantIdx((prev) => ((prev ?? 0) + 1) % VARIANTS.length);
      } else if (e.key === "ArrowLeft" && e.shiftKey) {
        setVariantIdx(
          (prev) => ((prev ?? 0) - 1 + VARIANTS.length) % VARIANTS.length
        );
      } else if (e.key.toLowerCase() === "r" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        setVariantIdx((prev) => ((prev ?? 0) + 1) % VARIANTS.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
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

