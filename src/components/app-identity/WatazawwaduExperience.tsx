"use client";

import { useState } from "react";
import { BookOpen, Calculator, Compass, RotateCcw, Sparkles } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

type ExperienceTab = "tasbih" | "mushaf" | "khatmah" | "qibla";

const DHIKR_PRESETS = [
  {
    ar: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
    en: "SubhanAllahi wa bihamdih",
    target: 33,
  },
  {
    ar: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ",
    en: "Alhamdulillahi Rabbil 'Alamin",
    target: 33,
  },
  {
    ar: "اللَّهُ أَكْبَرُ كَبِيرًا",
    en: "Allahu Akbar Kabira",
    target: 33,
  },
  {
    ar: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ",
    en: "Allahumma salli 'ala Muhammad",
    target: 10,
  },
];

const MUSHAF_THEMES = [
  {
    id: "parchment",
    ar: "ورقي دافئ",
    en: "Warm Parchment",
    bg: "#F4EAD5",
    ink: "#1E1B16",
    accent: "#1F3D2B",
  },
  {
    id: "plum",
    ar: "ليلي برقوقي",
    en: "Plum Night",
    bg: "#211723",
    ink: "#F6EFE2",
    accent: "#E6C67E",
  },
  {
    id: "emerald",
    ar: "زمردي هادئ",
    en: "Deep Emerald",
    bg: "#162A22",
    ink: "#F4EFE4",
    accent: "#E6C67E",
  },
] as const;

export function WatazawwaduExperience() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const [tab, setTab] = useState<ExperienceTab>("tasbih");

  // Tasbih state
  const [dhikrIdx, setDhikrIdx] = useState(0);
  const [count, setCount] = useState(0);
  const currentDhikr = DHIKR_PRESETS[dhikrIdx] ?? DHIKR_PRESETS[0];

  // Mushaf state
  const [mushafThemeId, setMushafThemeId] = useState<string>("parchment");
  const [fontSize, setFontSize] = useState(26);
  const activeMushafTheme =
    MUSHAF_THEMES.find((t) => t.id === mushafThemeId) ?? MUSHAF_THEMES[0];

  // Khatmah calculator state
  const [khatmahDays, setKhatmahDays] = useState(30);
  const pagesPerDay = Math.ceil(604 / khatmahDays);
  const pagesPerPrayer = Math.max(1, Math.ceil(pagesPerDay / 5));

  // Qibla compass state (Cairo Qibla = 136 deg)
  const QIBLA_BEARING = 136;
  const [phoneHeading, setPhoneHeading] = useState(61);
  const rawDiff = ((QIBLA_BEARING - phoneHeading + 540) % 360) - 180;
  const absDiff = Math.abs(Math.round(rawDiff));
  const isAligned = absDiff <= 4;

  const tabs: {
    id: ExperienceTab;
    icon: typeof Sparkles;
    ar: string;
    en: string;
  }[] = [
    {
      id: "tasbih",
      icon: Sparkles,
      ar: "مسبحة اللؤلؤ",
      en: "Pearl Tasbih",
    },
    {
      id: "mushaf",
      icon: BookOpen,
      ar: "معاينة المصحف",
      en: "Mushaf Reader",
    },
    {
      id: "khatmah",
      icon: Calculator,
      ar: "حاسبة الختمة",
      en: "Khatmah Planner",
    },
    {
      id: "qibla",
      icon: Compass,
      ar: "بوصلة القبلة",
      en: "Qibla Compass",
    },
  ];

  const handleTasbihTap = () => {
    setCount((prev) => (prev >= currentDhikr.target ? 1 : prev + 1));
  };

  return (
    <section
      id="interactive-demo"
      className="scroll-mt-24 rounded-3xl p-6 sm:p-10 space-y-8 backdrop-blur-md"
      style={{
        backgroundColor: "var(--app-glass, var(--app-surface))",
        border: "1px solid var(--app-border)",
      }}
    >
      {/* Header + Live Mode Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <p
            className="font-mono text-xs uppercase tracking-[0.18em]"
            style={{ color: "var(--app-gold, var(--app-accent))" }}
          >
            {isAr
              ? "جرّب أدوات وَتَزَوَّدُوا مباشرة"
              : "Interactive Live Sandbox"}
          </p>
          <h2
            className="mt-2 text-3xl sm:text-4xl font-medium"
            style={{ fontFamily: "var(--app-font-display)" }}
          >
            {isAr
              ? "تفاعل مع روح التطبيق قبل التحميل"
              : "Experience Watazawwadu in Your Browser"}
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {tabs.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className="inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono text-xs transition-all cursor-pointer"
                style={{
                  backgroundColor: active
                    ? "var(--app-accent)"
                    : "var(--app-bg)",
                  color: active ? "var(--app-bg)" : "var(--app-ink)",
                  border: "1px solid var(--app-border)",
                }}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{isAr ? item.ar : item.en}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab 1: Interactive Pearl Tasbih */}
      {tab === "tasbih" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 space-y-3">
            <p
              className="font-mono text-[11px] uppercase tracking-[0.16em]"
              style={{ color: "var(--app-muted)" }}
            >
              {isAr ? "اختر الذكر" : "Select Dhikr"}
            </p>
            <div className="space-y-2">
              {DHIKR_PRESETS.map((item, idx) => {
                const selected = idx === dhikrIdx;
                return (
                  <button
                    key={item.en}
                    type="button"
                    onClick={() => {
                      setDhikrIdx(idx);
                      setCount(0);
                    }}
                    className="w-full rounded-2xl px-4 py-3 text-start transition-all cursor-pointer"
                    style={{
                      backgroundColor: "var(--app-bg)",
                      border: selected
                        ? "1px solid var(--app-accent)"
                        : "1px solid var(--app-border)",
                    }}
                  >
                    <div
                      className="text-base font-medium"
                      style={{ color: "var(--app-ink)" }}
                    >
                      {isAr ? item.ar : item.en}
                    </div>
                    <div
                      className="font-mono text-[10px] mt-0.5"
                      style={{ color: "var(--app-accent)" }}
                    >
                      {isAr
                        ? `الهدف: ${item.target} مرة`
                        : `Target: ${item.target}x`}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className="lg:col-span-7 rounded-2xl p-6 sm:p-8 flex flex-col items-center text-center space-y-6"
            style={{
              backgroundColor: "var(--app-bg)",
              border: "1px solid var(--app-border)",
            }}
          >
            <p
              dir="rtl"
              className="text-2xl sm:text-3xl font-medium leading-relaxed"
              style={{
                fontFamily: "var(--app-font-display)",
                color: "var(--app-ink)",
              }}
            >
              {currentDhikr.ar}
            </p>

            {/* Tactile Pearl Beads */}
            <div className="flex items-center justify-center gap-2.5 py-2">
              {[0, 1, 2, 3, 4].map((bead) => {
                const activeBead = count > 0 && bead === (count - 1) % 5;
                return (
                  <span
                    key={bead}
                    className="rounded-full transition-all duration-200"
                    style={{
                      width: activeBead ? 22 : 16,
                      height: activeBead ? 22 : 16,
                      background: activeBead
                        ? "radial-gradient(circle at 35% 35%, #FFF8E7, #E6C67E)"
                        : "radial-gradient(circle at 35% 35%, #EAE0CC, #9A8B74)",
                      boxShadow: activeBead
                        ? "0 0 16px rgba(230, 198, 126, 0.55)"
                        : "none",
                    }}
                  />
                );
              })}
            </div>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={handleTasbihTap}
                className="rounded-full px-8 py-3.5 font-mono text-sm font-bold tracking-[0.08em] transition-transform active:scale-95 cursor-pointer"
                style={{
                  backgroundColor: "var(--app-accent)",
                  color: "var(--app-bg)",
                }}
              >
                {count} / {currentDhikr.target} —{" "}
                {isAr ? "تسبيح" : "Tap to Count"}
              </button>

              <button
                type="button"
                onClick={() => setCount(0)}
                aria-label={isAr ? "تصفير العداد" : "Reset counter"}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors cursor-pointer"
                style={{
                  backgroundColor: "var(--app-surface)",
                  color: "var(--app-ink)",
                  border: "1px solid var(--app-border)",
                }}
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Interactive Uthmani Mushaf Reader */}
      {tab === "mushaf" && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {MUSHAF_THEMES.map((themeItem) => {
                const active = themeItem.id === mushafThemeId;
                return (
                  <button
                    key={themeItem.id}
                    type="button"
                    onClick={() => setMushafThemeId(themeItem.id)}
                    className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-xs cursor-pointer"
                    style={{
                      backgroundColor: active
                        ? "var(--app-accent)"
                        : "var(--app-bg)",
                      color: active ? "var(--app-bg)" : "var(--app-ink)",
                      border: "1px solid var(--app-border)",
                    }}
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-white/30"
                      style={{ backgroundColor: themeItem.bg }}
                    />
                    <span>{isAr ? themeItem.ar : themeItem.en}</span>
                  </button>
                );
              })}
            </div>

            <label className="flex items-center gap-3 font-mono text-xs">
              <span style={{ color: "var(--app-muted)" }}>
                {isAr ? "حجم الخط" : "Font Size"}: {fontSize}px
              </span>
              <input
                type="range"
                min={20}
                max={36}
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="accent-[var(--app-accent)]"
              />
            </label>
          </div>

          <div
            className="rounded-2xl p-6 sm:p-10 text-center space-y-4 transition-colors duration-300"
            style={{
              backgroundColor: activeMushafTheme.bg,
              color: activeMushafTheme.ink,
              border: "1px solid var(--app-border)",
            }}
          >
            <div
              className="font-mono text-[11px] uppercase tracking-[0.18em]"
              style={{ color: activeMushafTheme.accent }}
            >
              {isAr
                ? "سورة البقرة · آية ١٩٧"
                : "Surah Al-Baqarah · Verse 197"}
            </div>
            <p
              dir="rtl"
              className="leading-[2] transition-all duration-200"
              style={{
                fontSize: `${fontSize}px`,
                fontFamily: "var(--app-font-display)",
              }}
            >
              ﴿ وَتَزَوَّدُوا فَإِنَّ خَيْرَ الزَّادِ التَّقْوَىٰ ۚ وَاتَّقُونِ يَا أُولِي الْأَلْبَابِ ﴾
            </p>
            <p className="text-xs opacity-75 max-w-xl mx-auto">
              {isAr
                ? "وضع القراءة الورقي الدافئ والليلي مصمم لتقليل إجهاد العين أثناء القراءة الطويلة."
                : "Warm parchment and night themes engineered to reduce eye strain during extended Quran reading."}
            </p>
          </div>
        </div>
      )}

      {/* Tab 3: Live Khatmah Planner */}
      {tab === "khatmah" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6 space-y-4">
            <label className="block space-y-2">
              <div className="flex justify-between font-mono text-xs">
                <span style={{ color: "var(--app-muted)" }}>
                  {isAr ? "مدة الختمة المستهدفة" : "Target Khatmah Duration"}
                </span>
                <span style={{ color: "var(--app-accent)" }}>
                  {khatmahDays} {isAr ? "يوماً" : "days"}
                </span>
              </div>
              <input
                type="range"
                min={5}
                max={90}
                value={khatmahDays}
                onChange={(e) => setKhatmahDays(Number(e.target.value))}
                className="w-full accent-[var(--app-accent)]"
              />
            </label>

            <div className="flex flex-wrap gap-2">
              {[7, 15, 30, 60].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setKhatmahDays(d)}
                  className="rounded-full px-3.5 py-1.5 font-mono text-xs cursor-pointer"
                  style={{
                    backgroundColor:
                      khatmahDays === d ? "var(--app-accent)" : "var(--app-bg)",
                    color:
                      khatmahDays === d ? "var(--app-bg)" : "var(--app-ink)",
                    border: "1px solid var(--app-border)",
                  }}
                >
                  {d} {isAr ? "يوم" : "days"}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-3 gap-3">
            {[
              {
                val: `${pagesPerDay}`,
                label: isAr ? "صفحة / يوم" : "Pages / Day",
              },
              {
                val: `${pagesPerPrayer}`,
                label: isAr ? "صفحة / صلاة" : "Pages / Prayer",
              },
              {
                val: "604",
                label: isAr ? "إجمالي المصحف" : "Total Pages",
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl p-4 text-center"
                style={{
                  backgroundColor: "var(--app-bg)",
                  border: "1px solid var(--app-border)",
                }}
              >
                <div
                  className="text-3xl font-bold"
                  style={{
                    color: "var(--app-accent)",
                    fontFamily: "var(--app-font-display)",
                  }}
                >
                  {stat.val}
                </div>
                <div
                  className="font-mono text-[11px] mt-1"
                  style={{ color: "var(--app-muted)" }}
                >
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Interactive Qibla Compass */}
      {tab === "qibla" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="space-y-1">
              <p
                className="font-mono text-xs uppercase tracking-[0.16em]"
                style={{ color: "var(--app-gold, var(--app-accent))" }}
              >
                {isAr
                  ? "القاهرة · 136° من الشمال الحقيقي"
                  : "Cairo · 136° from True North"}
              </p>
              <h3
                className="text-2xl font-medium"
                style={{ fontFamily: "var(--app-font-display)" }}
              >
                {isAligned
                  ? isAr
                    ? "أنت متجه نحو القبلة تماماً ✓"
                    : "Aligned with the Qibla ✓"
                  : rawDiff > 0
                    ? isAr
                      ? `أدر الهاتف يميناً ${absDiff}°`
                      : `Turn phone ${absDiff}° right`
                    : isAr
                      ? `أدر الهاتف يساراً ${absDiff}°`
                      : `Turn phone ${absDiff}° left`}
              </h3>
            </div>

            <label className="block space-y-2">
              <div className="flex justify-between font-mono text-xs">
                <span style={{ color: "var(--app-muted)" }}>
                  {isAr ? "اتجاه الهاتف الحالي" : "Current Phone Heading"}
                </span>
                <span style={{ color: "var(--app-gold, var(--app-accent))" }}>
                  {phoneHeading}°
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={359}
                value={phoneHeading}
                onChange={(e) => setPhoneHeading(Number(e.target.value))}
                className="w-full accent-[var(--app-accent)]"
              />
            </label>

            <div className="flex flex-wrap gap-2">
              {[
                { deg: 0, ar: "الشمال 0°", en: "North 0°" },
                { deg: 90, ar: "الشرق 90°", en: "East 90°" },
                { deg: 136, ar: "القبلة 136°", en: "Qibla 136°" },
                { deg: 270, ar: "الغرب 270°", en: "West 270°" },
              ].map((preset) => (
                <button
                  key={preset.deg}
                  type="button"
                  onClick={() => setPhoneHeading(preset.deg)}
                  className="rounded-full px-3.5 py-1.5 font-mono text-xs cursor-pointer"
                  style={{
                    backgroundColor:
                      phoneHeading === preset.deg
                        ? "var(--app-accent)"
                        : "var(--app-bg)",
                    color:
                      phoneHeading === preset.deg
                        ? "var(--app-bg)"
                        : "var(--app-ink)",
                    border: "1px solid var(--app-border)",
                  }}
                >
                  {isAr ? preset.ar : preset.en}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 flex justify-center">
            <div
              className="relative h-64 w-64 rounded-full flex items-center justify-center shadow-2xl"
              style={{
                background:
                  "radial-gradient(circle at center, #1C4A3B 0%, #123328 100%)",
                border: `3px solid ${isAligned ? "#E6C67E" : "rgba(230, 198, 126, 0.55)"}`,
              }}
            >
              {/* Cardinal labels */}
              <span className="absolute top-3 font-mono text-[11px] font-bold text-[#E6C67E]">
                {isAr ? "شمال" : "N"}
              </span>
              <span className="absolute bottom-3 font-mono text-[11px] text-[#F6EFE2]/70">
                {isAr ? "جنوب" : "S"}
              </span>
              <span className="absolute end-3 font-mono text-[11px] text-[#F6EFE2]/70">
                {isAr ? "شرق" : "E"}
              </span>
              <span className="absolute start-3 font-mono text-[11px] text-[#F6EFE2]/70">
                {isAr ? "غرب" : "W"}
              </span>

              {/* Fixed Qibla marker at 136 deg */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{ transform: `rotate(${QIBLA_BEARING}deg)` }}
              >
                <div className="mx-auto mt-6 h-5 w-5 rounded-md bg-[#E6C67E] flex items-center justify-center shadow-md">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[#123328]" />
                </div>
              </div>

              {/* Rotating phone heading needle */}
              <div
                className="absolute inset-0 pointer-events-none transition-transform duration-200"
                style={{ transform: `rotate(${phoneHeading}deg)` }}
              >
                <div
                  className="mx-auto mt-10 h-20 w-1.5 rounded-full"
                  style={{
                    background: isAligned
                      ? "linear-gradient(to top, transparent, #E6C67E)"
                      : "linear-gradient(to top, transparent, #6DE0D0)",
                  }}
                />
              </div>

              {/* Center pivot */}
              <div className="h-4 w-4 rounded-full bg-[#E6C67E] border-2 border-[#123328] z-10" />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
