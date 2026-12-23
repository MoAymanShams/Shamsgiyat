"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Check, Copy, EyeOff, HardDrive, ShieldCheck } from "lucide-react";
import { EditorialPageShell } from "@/components/EditorialPageShell";
import { FloatingToast } from "@/components/FloatingToast";
import { useLanguage } from "@/components/LanguageProvider";
import { getLocalizedApp, SHAMS_APPS } from "@/data/apps";
import { copyToClipboard } from "@/lib/clipboard";
import { SITE_EMAIL } from "@/lib/site";

export default function PrivacyPage() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const [selectedApp, setSelectedApp] = useState<string>("all");
  const [copiedUrl, setCopiedUrl] = useState(false);
  const filterGroupRef = useRef<HTMLDivElement>(null);
  const filterBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [filterPill, setFilterPill] = useState<{
    left: number;
    top: number;
    width: number;
    height: number;
  } | null>(null);
  const [filterReady, setFilterReady] = useState(false);
  const listInnerRef = useRef<HTMLDivElement>(null);
  const [listHeight, setListHeight] = useState<number | null>(null);
  const [heightAnimReady, setHeightAnimReady] = useState(false);

  useLayoutEffect(() => {
    const inner = listInnerRef.current;
    if (!inner) return;
    setListHeight(inner.offsetHeight);
  }, [selectedApp, lang]);

  useEffect(() => {
    const inner = listInnerRef.current;
    if (!inner || typeof ResizeObserver === "undefined") return;
    const raf = window.requestAnimationFrame(() => setHeightAnimReady(true));
    const ro = new ResizeObserver(() => {
      setListHeight(inner.offsetHeight);
    });
    ro.observe(inner);
    return () => {
      window.cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  useEffect(() => {
    const updatePill = () => {
      const container = filterGroupRef.current;
      const activeBtn = filterBtnRefs.current[selectedApp];
      if (!container || !activeBtn) return;
      setFilterPill({
        left: activeBtn.offsetLeft,
        top: activeBtn.offsetTop,
        width: activeBtn.offsetWidth,
        height: activeBtn.offsetHeight,
      });
    };

    updatePill();
    const raf = window.requestAnimationFrame(() => setFilterReady(true));
    window.addEventListener("resize", updatePill);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", updatePill);
    };
  }, [selectedApp, lang]);

  const badges = isAr
    ? [
        { icon: EyeOff, label: "0% إعلانات", sub: "لا توجد أي شبكات إعلانية" },
        { icon: ShieldCheck, label: "0% تتبع", sub: "لا نجمع بيانات استخدام" },
        { icon: HardDrive, label: "100% محلي", sub: "بياناتك تبقى على جهازك" },
      ]
    : [
        { icon: EyeOff, label: "0% Ads", sub: "Zero ad networks or SDKs" },
        { icon: ShieldCheck, label: "0% Trackers", sub: "No hidden analytics" },
        { icon: HardDrive, label: "100% Local", sub: "Data stays on your device" },
      ];

  const sections = isAr
    ? [
        {
          num: "01",
          title: "البيانات التي نجمعها (سياسة عدم التتبع)",
          body: "تصمم تطبيقات الشمس للبرمجيات للعمل محلياً على جهازك. لا نجمع بيانات شخصية، لا نبيع معلوماتك، ولا نستخدم مكتبات إعلانات أو تتبع خفي في تطبيقاتنا.",
        },
        {
          num: "02",
          title: "التخزين المحلي والنسخ الاحتياطي",
          body: "جميع ملفاتك، تقدم القراءة في (بصيرة)، المفضلة في (راديو شمس)، الأذكار في (وتزودوا)، ولوحات الرسم في (خيال) تُحفظ محلياً على جهازك فقط.",
        },
        {
          num: "03",
          title: "الأذونات المطلوبة على أندرويد وويندوز",
          body: "يُطلب الإذن فقط عند الحاجة الوظيفية المباشرة (مثل: الموقع الجغرافي التقريبي لاتجاه القبلة ومواقيت الصلاة في وتزودوا، أو التخزين لحفظ لوحات الرسم في خيال) ولا يُرسل أي منها لخوادم خارجية.",
        },
        {
          num: "04",
          title: "التواصل وحقوقك",
          body: `لأي استفسار حول الخصوصية أو لمراجعة سياسة أي تطبيق قبل نشره، يمكنك التواصل معنا مباشرة عبر ${SITE_EMAIL}.`,
        },
      ]
    : [
        {
          num: "01",
          title: "Data Collection & Zero-Telemetry Policy",
          body: "Shamsgiyat applications are built local-first. We do not sell personal data, embed third-party ad SDKs, or run hidden analytics trackers across our Android or Windows software.",
        },
        {
          num: "02",
          title: "On-Device Storage",
          body: "Your reading progress in Baseera, saved stations in Shams Radio, Adhkar counters in Watazawwadu, and artwork layers in Khayal remain strictly on your device.",
        },
        {
          num: "03",
          title: "Platform Permissions (Android & Windows)",
          body: "Permissions are requested solely for core functionality—such as approximate location for Qibla & prayer times in Watazawwadu, or file access to save illustrations in Khayal—and never leave your device.",
        },
        {
          num: "04",
          title: "Contact & Compliance",
          body: `For privacy inquiries or Google Play / store compliance questions, reach us directly at ${SITE_EMAIL}.`,
        },
      ];

  const appPermissions: Record<string, string[]> = isAr
    ? {
        watazawwadu: [
          "موقع تقريبي لحساب القبلة ومواقيت الصلاة.",
          "تخزين محلي للصوتيات والقرآن للعمل بدون إنترنت.",
        ],
        "shams-radio": [
          "اتصال الشبكة لبث المحطات الإذاعية المباشرة.",
          "تشغيل الصوت في الخلفية.",
        ],
        khayal: [
          "قراءة وكتابة الملفات المحلية لحفظ اللوحات.",
          "تصدير الرسومات والمشاريع إلى جهازك.",
        ],
        baseera: [
          "تخزين محلي لحفظ مستوى تقدم الطفل.",
          "عمل كامل 100% بدون أي اتصال بالإنترنت.",
        ],
      }
    : {
        watazawwadu: [
          "Approximate location for Qibla & prayer times.",
          "Local audio and Quran caching for offline use.",
        ],
        "shams-radio": [
          "Network access for live radio streaming.",
          "Background audio playback.",
        ],
        khayal: [
          "Local file access to save layered artwork.",
          "Exporting illustrations and projects to your device.",
        ],
        baseera: [
          "On-device storage for child reading progress.",
          "100% offline functionality with no internet required.",
        ],
      };

  const copyStoreUrl = async () => {
    const suffix = selectedApp === "all" ? "" : `?app=${selectedApp}`;
    const url = `${window.location.origin}/privacy${suffix}`;
    const ok = await copyToClipboard(url);
    if (!ok) return;
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 1800);
  };

  return (
    <EditorialPageShell
      index="04"
      eyebrow={isAr ? "الخصوصية والشفافية" : "Privacy & Compliance"}
      title={isAr ? "سياسة الخصوصية" : "Privacy Policy"}
      subtitle={
        isAr
          ? "التزام واضح بحماية بياناتك عبر جميع تطبيقات الشمس للبرمجيات على أندرويد وويندوز."
          : "Clear, human-readable privacy commitments across all Shamsgiyat Android and Windows applications."
      }
    >
      <div className="space-y-8">
        {/* Visual Trust Highlights */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {badges.map((b, i) => {
            const Icon = b.icon;
            return (
              <div
                key={b.label}
                style={{ animationDelay: `${i * 55}ms` }}
                className="faq-item-enter rounded-2xl border border-hairline bg-elevated/50 p-5 flex items-center gap-4"
              >
                <div className="h-10 w-10 rounded-full bg-terracotta/15 text-terracotta flex items-center justify-center shrink-0">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-serif text-xl font-medium text-ink">
                    {b.label}
                  </div>
                  <div className="text-xs text-ink-3">{b.sub}</div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sections.map((sec, i) => (
            <section
              key={sec.num}
              style={{ animationDelay: `${120 + i * 55}ms` }}
              className="faq-item-enter rounded-2xl border border-hairline bg-card p-6 sm:p-7"
            >
              <span className="font-mono text-xs font-bold text-terracotta">
                {sec.num}
              </span>
              <h2 className="mt-2 font-serif text-2xl font-medium text-ink">
                {sec.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-3">
                {sec.body}
              </p>
            </section>
          ))}
        </div>

        {/* Per-App Permissions Summary for Google Play / Windows */}
        <section className="rounded-2xl border border-hairline bg-elevated/45 p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-terracotta">
              {isAr
                ? "أذونات كل تطبيق (جوجل بلاي وويندوز)"
                : "Per-Application Permission Summary"}
            </h2>
            <button
              type="button"
              onClick={copyStoreUrl}
              className="inline-flex items-center gap-2 rounded-full border border-hairline bg-page px-3.5 py-1.5 font-mono text-[11px] text-ink hover:border-terracotta hover:text-terracotta transition-colors cursor-pointer"
            >
              {copiedUrl ? (
                <>
                  <Check className="h-3.5 w-3.5 text-terracotta" />
                  <span>{isAr ? "تم نسخ الرابط" : "URL Copied"}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>
                    {isAr ? "نسخ رابط السياسة للمتجر" : "Copy Store Privacy URL"}
                  </span>
                </>
              )}
            </button>
          </div>

          {/* App Filter with sliding terracotta pill */}
          <div
            ref={filterGroupRef}
            role="tablist"
            aria-label={isAr ? "تصفية حسب التطبيق" : "Filter by application"}
            className="relative flex flex-wrap gap-2"
          >
            {filterPill && (
              <span
                aria-hidden="true"
                style={{
                  transform: `translate3d(${filterPill.left}px, ${filterPill.top}px, 0)`,
                  width: `${filterPill.width}px`,
                  height: `${filterPill.height}px`,
                }}
                className={`pointer-events-none absolute top-0 left-0 rounded-full bg-terracotta shadow-sm motion-reduce:transition-none ${
                  filterReady
                    ? "transition-[transform,width,height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    : ""
                }`}
              />
            )}
            <button
              ref={(el) => {
                filterBtnRefs.current.all = el;
              }}
              type="button"
              role="tab"
              aria-selected={selectedApp === "all"}
              onClick={() => setSelectedApp("all")}
              className={`relative z-10 rounded-full border px-3.5 py-1 font-mono text-[11px] cursor-pointer transition-colors duration-200 ${
                selectedApp === "all"
                  ? filterPill
                    ? "border-transparent text-cream"
                    : "border-transparent bg-terracotta text-cream"
                  : "border-hairline bg-page/70 text-ink-2 hover:border-terracotta"
              }`}
            >
              {isAr ? "الكل" : "All"}
            </button>
            {SHAMS_APPS.map((app) => {
              const isActive = selectedApp === app.id;
              return (
                <button
                  key={app.id}
                  ref={(el) => {
                    filterBtnRefs.current[app.id] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedApp(app.id)}
                  className={`relative z-10 rounded-full border px-3.5 py-1 font-mono text-[11px] cursor-pointer transition-colors duration-200 ${
                    isActive
                      ? filterPill
                        ? "border-transparent text-cream"
                        : "border-transparent bg-terracotta text-cream"
                      : "border-hairline bg-page/70 text-ink-2 hover:border-terracotta"
                  }`}
                >
                  {getLocalizedApp(app, lang).name}
                </button>
              );
            })}
          </div>

          <div
            style={
              listHeight !== null ? { height: `${listHeight}px` } : undefined
            }
            className={`overflow-hidden ${
              heightAnimReady ? "verify-height-anim" : ""
            }`}
          >
            <div ref={listInnerRef} className="pb-1">
              <div
                key={selectedApp}
                className="grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                {SHAMS_APPS.filter(
                  (app) => selectedApp === "all" || selectedApp === app.id
                ).map((app, i) => {
                  const content = getLocalizedApp(app, lang);
                  const bullets = appPermissions[app.id] ?? [];
                  return (
                    <div
                      key={app.id}
                      style={{
                        animationDelay: `${Math.min(i, 6) * 45}ms`,
                      }}
                      className="faq-item-enter rounded-xl border border-hairline bg-page p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-serif text-xl font-medium text-ink">
                          {content.name}
                        </span>
                        <span className="font-mono text-[10px] uppercase text-terracotta">
                          {app.platforms
                            .map((p) => content.platformLabels?.[p] ?? p)
                            .join(" · ")}
                        </span>
                      </div>
                      <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-ink-3">
                        {bullets.map((point) => (
                          <li key={point} className="flex items-start gap-2">
                            <span
                              aria-hidden="true"
                              className="mt-1.5 h-1.5 w-1.5 rounded-full bg-terracotta shrink-0"
                            />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </div>

      <FloatingToast open={copiedUrl}>
        <Check
          className="h-3.5 w-3.5 shrink-0 text-terracotta"
          aria-hidden="true"
        />
        <span>
          {isAr
            ? "تم نسخ رابط سياسة الخصوصية للمتجر"
            : "Store privacy URL copied"}
        </span>
      </FloatingToast>
    </EditorialPageShell>
  );
}
