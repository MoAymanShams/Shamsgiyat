"use client";

import { useRef, useState } from "react";
import { Check, Copy, Download, ShieldAlert, ShieldCheck } from "lucide-react";
import { EditorialPageShell } from "@/components/EditorialPageShell";
import { FloatingToast } from "@/components/FloatingToast";
import { GeometricMotif } from "@/components/GeometricMotif";
import { useLanguage } from "@/components/LanguageProvider";
import { getLocalizedApp, SHAMS_APPS } from "@/data/apps";
import { copyToClipboard } from "@/lib/clipboard";
import { announce } from "@/lib/announce";

interface SwatchItem {
  nameAr: string;
  nameEn: string;
  hex: string;
  roleAr: string;
  roleEn: string;
}

const DAYLIGHT_SWATCHES: SwatchItem[] = [
  {
    nameAr: "كريم الشمس",
    nameEn: "Sun Cream",
    hex: "#FAF0DC",
    roleAr: "الخلفية الأساسية",
    roleEn: "Primary Surface",
  },
  {
    nameAr: "رمال دافئة",
    nameEn: "Warm Sand",
    hex: "#F4E4C8",
    roleAr: "البطاقات والأسطح",
    roleEn: "Elevated Surface",
  },
  {
    nameAr: "أفق خوخي",
    nameEn: "Peach Horizon",
    hex: "#F4C7A1",
    roleAr: "تدرجات الهوية",
    roleEn: "Soft Accent",
  },
  {
    nameAr: "تراكوتا",
    nameEn: "Terracotta",
    hex: "#DC6B41",
    roleAr: "اللون المميّز",
    roleEn: "Primary Accent",
  },
  {
    nameAr: "إسبريسو عميق",
    nameEn: "Deep Espresso",
    hex: "#6E2E1D",
    roleAr: "النصوص الثانوية",
    roleEn: "Secondary Ink",
  },
  {
    nameAr: "حبر داكن",
    nameEn: "Umber Ink",
    hex: "#2E130B",
    roleAr: "النصوص الأساسية",
    roleEn: "Primary Ink",
  },
];

const DUSK_SWATCHES: SwatchItem[] = [
  {
    nameAr: "ليل العنبر",
    nameEn: "Midnight Umber",
    hex: "#1D0C07",
    roleAr: "الخلفية الأساسية",
    roleEn: "Primary Surface",
  },
  {
    nameAr: "سطح الغسق",
    nameEn: "Dusk Surface",
    hex: "#2A120A",
    roleAr: "البطاقات المرتفعة",
    roleEn: "Elevated Surface",
  },
  {
    nameAr: "جمر داكن",
    nameEn: "Ember Card",
    hex: "#2E130B",
    roleAr: "أسطح التفاعل",
    roleEn: "Card Surface",
  },
  {
    nameAr: "سيينا محترقة",
    nameEn: "Burnt Sienna",
    hex: "#BA4F2C",
    roleAr: "حالة التحويم",
    roleEn: "Hover Accent",
  },
  {
    nameAr: "تراكوتا",
    nameEn: "Terracotta",
    hex: "#DC6B41",
    roleAr: "اللون المميّز",
    roleEn: "Primary Accent",
  },
  {
    nameAr: "كريم الشمس",
    nameEn: "Sun Cream",
    hex: "#FAF0DC",
    roleAr: "النصوص الأساسية",
    roleEn: "Primary Ink",
  },
];

const FONT_SPECIMENS = [
  {
    family: "Thmanyah Serif Display",
    familyClass: "font-[family-name:var(--font-thmanyah-display)]",
    scriptAr: "عربي · عناوين رئيسية",
    scriptEn: "Arabic · Display Headings",
    weights: "300 · 400 · 500 · 700 · 900",
    sample: "نصنع برمجيات هادئة تدوم طويلاً.",
    sizeClass: "text-2xl sm:text-3xl font-medium",
    dir: "rtl" as const,
  },
  {
    family: "Thmanyah Serif Text",
    familyClass: "font-[family-name:var(--font-thmanyah-text)]",
    scriptAr: "عربي · نصوص تحريرية",
    scriptEn: "Arabic · Editorial Body",
    weights: "300 · 400 · 500 · 700 · 900",
    sample: "تجربة قراءة عربية واضحة ومريحة تُحترم فيها الخصوصية والتفاصيل.",
    sizeClass: "text-lg sm:text-xl leading-relaxed",
    dir: "rtl" as const,
  },
  {
    family: "Thmanyah Sans",
    familyClass: "font-[family-name:var(--font-thmanyah-sans)]",
    scriptAr: "عربي · واجهات وأزرار",
    scriptEn: "Arabic · UI & Controls",
    weights: "300 · 400 · 500 · 700 · 900",
    sample: "التحقق من السلامة · الإصدار 2.1.0 · أندرويد وويندوز",
    sizeClass: "text-base sm:text-lg",
    dir: "rtl" as const,
  },
  {
    family: "Cormorant Garamond",
    familyClass: "font-serif",
    scriptAr: "إنجليزي · عناوين تحريرية",
    scriptEn: "Latin · Editorial Display",
    weights: "400 · 500 · 600 · 700 (Italic)",
    sample: "Independent software, built with warmth and architectural clarity.",
    sizeClass: "text-2xl sm:text-3xl font-medium",
    dir: "ltr" as const,
  },
  {
    family: "Plus Jakarta Sans",
    familyClass: "font-sans",
    scriptAr: "إنجليزي · نصوص وواجهات",
    scriptEn: "Latin · Body & Interface",
    weights: "400 · 500 · 600 · 700",
    sample: "Calm, local-first tools crafted for Android and Windows.",
    sizeClass: "text-base sm:text-lg",
    dir: "ltr" as const,
  },
  {
    family: "Space Mono",
    familyClass: "font-mono",
    scriptAr: "تقني · إصدارات وبصمات",
    scriptEn: "Monospace · Versions & Checksums",
    weights: "400 · 700",
    sample: "SHA-256: 8f4e2a9c1b7d... · v2.1.0",
    sizeClass: "text-sm sm:text-base",
    dir: "ltr" as const,
  },
];

export default function PressPage() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const [paletteTab, setPaletteTab] = useState<"daylight" | "dusk">("daylight");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toastText, setToastText] = useState<string>("");
  const toastTimerRef = useRef<number | null>(null);
  const svgContainerRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const showCopyToast = async (id: string, value: string, message: string) => {
    const ok = await copyToClipboard(value);
    if (!ok) return;
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setCopiedId(id);
    setToastText(message);
    announce(message);
    toastTimerRef.current = window.setTimeout(() => {
      setCopiedId(null);
      toastTimerRef.current = null;
    }, 2000);
  };

  const downloadSvg = (appId: string) => {
    const svgEl = svgContainerRefs.current[appId]?.querySelector("svg");
    if (!svgEl) return;
    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(svgEl);
    const blob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${appId}-emblem.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadPng = (appId: string) => {
    const svgEl = svgContainerRefs.current[appId]?.querySelector("svg");
    if (!svgEl) return;
    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(svgEl);
    const svgBlob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
    const svgUrl = URL.createObjectURL(svgBlob);

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 1024;
      canvas.height = 1024;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0, 1024, 1024);
        canvas.toBlob((pngBlob) => {
          if (!pngBlob) return;
          const pngUrl = URL.createObjectURL(pngBlob);
          const a = document.createElement("a");
          a.href = pngUrl;
          a.download = `${appId}-1024.png`;
          a.click();
          URL.revokeObjectURL(pngUrl);
        }, "image/png");
      }
      URL.revokeObjectURL(svgUrl);
    };
    img.src = svgUrl;
  };

  const shortBio = isAr
    ? "الشمس للبرمجيات (Shamsgiyat) استوديو برمجي مستقل يصنع تطبيقات عربية وإنجليزية هادئة لأندرويد وويندوز، بخصوصية محلية كاملة وبدون تتبع."
    : "Shamsgiyat is an independent software studio crafting calm, bilingual Arabic/English apps for Android and Windows—local-first and zero-telemetry.";

  const fullBoilerplate = isAr
    ? "تأسس استوديو الشمس للبرمجيات (Shamsgiyat) لبناء أدوات رقمية تجمع بين الدقة الهندسية والدفء البصري. تشمل تطبيقاته: «وَتَزَوَّدُوا» للعبادة اليومية أوفلاين، و«راديو شمس» للبث الإذاعي المباشر، و«خيال» للرسم الرقمي والخط العربي على ويندوز، و«بصيرة» لدعم القراءة للأطفال. تُصمَّم جميع التطبيقات لتعمل باحترام كامل لخصوصية المستخدم وبدون إعلانات أو تتبع خفي."
    : "Shamsgiyat is an independent software studio dedicated to building digital tools that pair engineering precision with warm editorial craft. Its suite includes Watazawwadu (an offline-first daily worship companion), Shams Radio (live global and Arabic radio streaming), Khayal (a digital painting and calligraphy studio for Windows), and Baseera (dyslexia reading support for children). Every application is built to respect user privacy—free of ads and hidden tracking.";

  const pillars = isAr
    ? [
        {
          num: "01",
          title: "وضوح معماري",
          desc: "واجهات نظيفة بلا ضجيج بصري؛ كل عنصر في الصفحة يؤدي وظيفة واضحة ومباشرة.",
        },
        {
          num: "02",
          title: "خصوصية أولاً",
          desc: "بيانات المستخدم تبقى على جهازه، بدون شبكات إعلانية أو تتبع سلوكي خفي.",
        },
        {
          num: "03",
          title: "ثنائية أصيلة",
          desc: "العربية ليست ترجمة ثانوية؛ الهوية والخطوط والتخطيط مصممة لـ RTL وLTR معاً.",
        },
      ]
    : [
        {
          num: "01",
          title: "Architectural Clarity",
          desc: "Calm, purposeful interfaces free of visual clutter—every element earns its place.",
        },
        {
          num: "02",
          title: "Privacy First",
          desc: "User data stays on-device with zero ad SDKs and no hidden behavioral tracking.",
        },
        {
          num: "03",
          title: "Native Bilingualism",
          desc: "Arabic is never an afterthought; typography and layouts are crafted natively for both RTL and LTR.",
        },
      ];

  const allowedRules = isAr
    ? [
        "استخدام ملفات SVG وPNG الرسمية المتاحة في هذه الصفحة دون تعديل نسبها.",
        "الإشارة إلى الاستوديو باسم «الشمس للبرمجيات» أو «Shamsgiyat» مع رابط للموقع الرسمي.",
        "استخدام لقطات الشاشة داخل المراجعات، المقالات التقنية، والتغطيات الصحفية.",
        "استخدام لوحة الضحى أو الغسق كما هي للحفاظ على وضوح التباين.",
      ]
    : [
        "Use the official SVG and 1024px PNG exports provided here without distorting proportions.",
        "Credit the studio as “Shamsgiyat” with a link back to the official website.",
        "Include app screenshots in editorial reviews, articles, and press coverage.",
        "Apply the Daylight or Dusk palettes as provided to preserve contrast.",
      ];

  const disallowedRules = isAr
    ? [
        "شدّ الشعارات أو قصّها أو إعادة تلوينها بألوان خارج الهوية الرسمية.",
        "إزالة أو طمس النسب أو استخدام الشعار للإيحاء بشراكة أو اعتماد رسمي دون إذن.",
        "وضع الشعار فوق خلفيات مزدحمة أو منخفضة التباين تفقد ملامحه وضوحها.",
        "إعادة توزيع ملفات التثبيت أو تعديلها خارج القنوات الرسمية الموثقة بـ SHA-256.",
      ]
    : [
        "Stretch, crop, rotate, or recolor emblems outside the official palette.",
        "Remove attribution or imply official endorsement or partnership without permission.",
        "Place emblems over noisy or low-contrast backgrounds that obscure the mark.",
        "Redistribute modified installers outside official SHA-256 verified channels.",
      ];

  const activeSwatches =
    paletteTab === "daylight" ? DAYLIGHT_SWATCHES : DUSK_SWATCHES;

  return (
    <EditorialPageShell
      index="10"
      eyebrow={isAr ? "حقيبة الصحافة والهوية" : "Press Kit & Brand"}
      title={isAr ? "الهوية البصرية والشعارات" : "Press Kit & Brand Assets"}
      subtitle={
        isAr
          ? "القصة الرسمية، الألوان، الخطوط، الشعارات الجاهزة للتحميل، وشروط استخدام الهوية في التغطيات الإعلامية."
          : "Official studio story, Daylight & Dusk palettes, typography, downloadable emblems, and brand usage guidelines."
      }
    >
      <div className="space-y-16">
        {/* 01 · Brand Story, Copy & Pillars */}
        <section className="space-y-6">
          <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-terracotta">
            {isAr ? "01 · الكلام والبناء" : "01 · Voice, Story & Copy"}
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {[
              {
                id: "bio-short",
                label: isAr ? "وصف مختصر (للإشارات السريعة)" : "Short Bio",
                text: shortBio,
              },
              {
                id: "bio-full",
                label: isAr
                  ? "نبذة رسمية (للمقالات والمراجعات)"
                  : "Official Boilerplate",
                text: fullBoilerplate,
              },
            ].map((item, idx) => (
              <div
                key={item.id}
                style={{ animationDelay: `${idx * 55}ms` }}
                className="faq-item-enter rounded-2xl border border-hairline bg-card p-5 sm:p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-terracotta">
                      {item.label}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        showCopyToast(
                          item.id,
                          item.text,
                          isAr ? "تم نسخ النص الرسمي" : "Brand copy copied"
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-page px-3 py-1 font-mono text-[10px] text-ink-2 hover:border-terracotta hover:text-terracotta transition-colors cursor-pointer"
                    >
                      {copiedId === item.id ? (
                        <Check className="h-3 w-3 text-terracotta" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      <span>
                        {copiedId === item.id
                          ? isAr
                            ? "تم النسخ"
                            : "Copied"
                          : isAr
                            ? "نسخ"
                            : "Copy"}
                      </span>
                    </button>
                  </div>
                  <p className="text-sm leading-relaxed text-ink-2">
                    {item.text}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {pillars.map((pillar, idx) => (
              <div
                key={pillar.num}
                style={{ animationDelay: `${120 + idx * 55}ms` }}
                className="faq-item-enter rounded-2xl border border-hairline bg-elevated/45 p-5 space-y-2"
              >
                <span className="font-mono text-xs font-bold text-terracotta">
                  {pillar.num}
                </span>
                <h3 className="font-serif text-xl font-medium text-ink">
                  {pillar.title}
                </h3>
                <p className="text-xs leading-relaxed text-ink-3">
                  {pillar.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 02 · Official Color Palette (Daylight / Dusk toggle) */}
        <section className="space-y-5 border-t border-hairline pt-12">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-terracotta">
              {isAr ? "02 · لوحة الألوان الرسمية" : "02 · Official Color Palette"}
            </h2>

            <div
              role="tablist"
              aria-label={isAr ? "وضع الألوان" : "Palette mode"}
              className="relative grid grid-cols-2 rounded-full border border-hairline bg-card p-1"
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute inset-y-1 start-1 w-[calc(50%-0.25rem)] rounded-full bg-terracotta shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                  paletteTab === "dusk"
                    ? isAr
                      ? "-translate-x-full"
                      : "translate-x-full"
                    : "translate-x-0"
                }`}
              />
              <button
                type="button"
                role="tab"
                aria-selected={paletteTab === "daylight"}
                onClick={() => setPaletteTab("daylight")}
                className={`relative z-10 rounded-full px-4 py-1 font-mono text-[11px] transition-colors duration-200 cursor-pointer ${
                  paletteTab === "daylight"
                    ? "text-cream"
                    : "text-ink-3 hover:text-ink"
                }`}
              >
                {isAr ? "الضحى" : "Daylight"}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={paletteTab === "dusk"}
                onClick={() => setPaletteTab("dusk")}
                className={`relative z-10 rounded-full px-4 py-1 font-mono text-[11px] transition-colors duration-200 cursor-pointer ${
                  paletteTab === "dusk"
                    ? "text-cream"
                    : "text-ink-3 hover:text-ink"
                }`}
              >
                {isAr ? "الغسق" : "Dusk"}
              </button>
            </div>
          </div>

          <div
            key={paletteTab}
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4"
          >
            {activeSwatches.map((swatch, idx) => (
              <button
                key={`${paletteTab}-${swatch.hex}`}
                type="button"
                style={{ animationDelay: `${idx * 40}ms` }}
                onClick={() =>
                  showCopyToast(
                    swatch.hex,
                    swatch.hex,
                    isAr
                      ? `تم نسخ اللون ${swatch.hex}`
                      : `Copied ${swatch.hex}`
                  )
                }
                className="faq-item-enter group rounded-2xl border border-hairline bg-card p-3 text-start hover:border-terracotta transition-colors cursor-pointer"
              >
                <div
                  className="h-16 w-full rounded-xl border border-hairline mb-3 transition-transform duration-300 group-hover:scale-[1.03]"
                  style={{ backgroundColor: swatch.hex }}
                />
                <div className="font-serif text-sm font-medium text-ink">
                  {isAr ? swatch.nameAr : swatch.nameEn}
                </div>
                <div className="text-[10px] text-ink-3 mt-0.5 truncate">
                  {isAr ? swatch.roleAr : swatch.roleEn}
                </div>
                <div className="flex items-center justify-between font-mono text-[11px] text-ink-2 mt-2">
                  <span dir="ltr">{swatch.hex}</span>
                  {copiedId === swatch.hex ? (
                    <Check className="h-3 w-3 text-terracotta" />
                  ) : (
                    <Copy className="h-3 w-3 opacity-50 group-hover:opacity-100" />
                  )}
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 03 · Typography System */}
        <section className="space-y-5 border-t border-hairline pt-12">
          <div className="space-y-1.5">
            <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-terracotta">
              {isAr ? "03 · نظام الخطوط" : "03 · Typography System"}
            </h2>
            <p className="text-sm text-ink-3">
              {isAr
                ? "الخطوط المعتمدة في واجهات الاستوديو والمحتوى التحريري بالعربية والإنجليزية."
                : "Official font families loaded across Shamsgiyat interfaces and editorial essays."}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {FONT_SPECIMENS.map((font, idx) => (
              <div
                key={font.family}
                style={{ animationDelay: `${Math.min(idx, 6) * 45}ms` }}
                className="faq-item-enter rounded-2xl border border-hairline bg-card p-5 sm:p-6 flex flex-col justify-between gap-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
                  <div>
                    <h3 className="font-mono text-xs font-bold text-ink">
                      {font.family}
                    </h3>
                    <p className="text-[11px] text-ink-3 mt-0.5">
                      {isAr ? font.scriptAr : font.scriptEn}
                    </p>
                  </div>
                  <span
                    dir="ltr"
                    className="rounded-full border border-hairline bg-page px-2.5 py-0.5 font-mono text-[10px] text-terracotta"
                  >
                    {font.weights}
                  </span>
                </div>

                <p
                  dir={font.dir}
                  className={`${font.familyClass} ${font.sizeClass} text-ink`}
                >
                  {font.sample}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 04 · Brand & App Motifs with Live SVG & PNG Export */}
        <section className="space-y-5 border-t border-hairline pt-12">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-terracotta">
              {isAr
                ? "04 · أيقونات التطبيقات والشعار"
                : "04 · Brand & App Emblems"}
            </h2>
            <a
              href="/icon.svg"
              download="shams-studio-icon.svg"
              className="inline-flex items-center gap-2 rounded-full border border-hairline bg-card px-4 py-1.5 font-mono text-[11px] text-ink hover:border-terracotta hover:text-terracotta transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              <span>
                {isAr ? "تحميل شعار الاستوديو SVG" : "Download Studio SVG"}
              </span>
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
            {SHAMS_APPS.map((app, idx) => {
              const content = getLocalizedApp(app, lang);
              return (
                <div
                  key={app.id}
                  style={{ animationDelay: `${idx * 50}ms` }}
                  className="faq-item-enter rounded-2xl border border-hairline bg-card p-4 flex flex-col justify-between transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-terracotta/50"
                >
                  <div>
                    <div
                      ref={(el) => {
                        svgContainerRefs.current[app.id] = el;
                      }}
                      className="overflow-hidden rounded-xl aspect-square mb-3"
                    >
                      <GeometricMotif variant={app.motif} />
                    </div>
                    <div className="font-serif text-lg font-medium text-ink">
                      {content.name}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => downloadSvg(app.id)}
                      className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg border border-hairline bg-page py-1.5 font-mono text-[10px] uppercase text-ink hover:border-terracotta hover:text-terracotta transition-colors cursor-pointer"
                    >
                      <Download className="h-3 w-3" />
                      <span>SVG</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadPng(app.id)}
                      className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg border border-hairline bg-page py-1.5 font-mono text-[10px] uppercase text-ink hover:border-terracotta hover:text-terracotta transition-colors cursor-pointer"
                    >
                      <Download className="h-3 w-3" />
                      <span>PNG</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 05 · Brand Usage Guidelines */}
        <section className="space-y-5 border-t border-hairline pt-12">
          <div className="space-y-1.5">
            <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-terracotta">
              {isAr
                ? "05 · شروط استخدام الهوية"
                : "05 · Brand Usage Guidelines"}
            </h2>
            <p className="text-sm text-ink-3">
              {isAr
                ? "ضوابط بسيطة تضمن ظهور شعارات وهوية الشمس للبرمجيات بشكل متسق وواضح."
                : "Simple guidelines to keep Shamsgiyat marks and identity crisp and consistent everywhere."}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="faq-item-enter rounded-2xl border border-hairline bg-card p-6 space-y-4">
              <div className="flex items-center gap-2.5 text-terracotta">
                <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <h3 className="font-serif text-xl font-medium text-ink">
                  {isAr ? "يُسمح به" : "Encouraged (Do)"}
                </h3>
              </div>
              <ul className="space-y-2.5 text-xs sm:text-sm leading-relaxed text-ink-2">
                {allowedRules.map((rule) => (
                  <li key={rule} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 rounded-full bg-terracotta shrink-0"
                    />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div
              style={{ animationDelay: "60ms" }}
              className="faq-item-enter rounded-2xl border border-hairline bg-elevated/45 p-6 space-y-4"
            >
              <div className="flex items-center gap-2.5 text-ink-2">
                <ShieldAlert
                  className="h-4 w-4 shrink-0 text-terracotta"
                  aria-hidden="true"
                />
                <h3 className="font-serif text-xl font-medium text-ink">
                  {isAr ? "يُرجى تجنّبه" : "Avoid (Don't)"}
                </h3>
              </div>
              <ul className="space-y-2.5 text-xs sm:text-sm leading-relaxed text-ink-3">
                {disallowedRules.map((rule) => (
                  <li key={rule} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 rounded-full bg-ink-3/60 shrink-0"
                    />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>

      <FloatingToast open={copiedId !== null}>
        <Check
          className="h-3.5 w-3.5 shrink-0 text-terracotta"
          aria-hidden="true"
        />
        <span>{toastText}</span>
      </FloatingToast>
    </EditorialPageShell>
  );
}
