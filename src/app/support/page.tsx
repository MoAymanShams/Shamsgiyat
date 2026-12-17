"use client";

import { useMemo, useRef, useState } from "react";
import { ArrowUpRight, ChevronDown, Search, X } from "lucide-react";
import { EditorialPageShell } from "@/components/EditorialPageShell";
import { SupportForm } from "@/components/SupportForm";
import { useLanguage } from "@/components/LanguageProvider";
import { getLocalizedApp, SHAMS_APPS } from "@/data/apps";

interface FaqItem {
  appId: string;
  q: string;
  a: string;
}

export default function SupportPage() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const formSectionRef = useRef<HTMLElement>(null);
  const [selectedAppId, setSelectedAppId] = useState<string>(
    SHAMS_APPS[0]?.id ?? "watazawwadu"
  );
  const [openFaq, setOpenFaq] = useState<string | null>(null);
  const [faqApp, setFaqApp] = useState<string>("all");
  const [faqQuery, setFaqQuery] = useState("");

  const appNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const app of SHAMS_APPS) {
      map.set(app.id, getLocalizedApp(app, lang).name);
    }
    map.set("general", isAr ? "عام والخصوصية" : "General & Privacy");
    return map;
  }, [lang, isAr]);

  const faqs: FaqItem[] = useMemo(
    () =>
      isAr
        ? [
            {
              appId: "watazawwadu",
              q: "هل يعمل تطبيق وتزودوا بدون اتصال بالإنترنت؟",
              a: "نعم، المصحف الشريف والأذكار والمسبحة ومواقيت الصلاة تعمل بالكامل بدون إنترنت، ويمكنك تحميل التلاوات الصوتية للاستماع أوفلاين.",
            },
            {
              appId: "watazawwadu",
              q: "كيف تعمل الختمة الجماعية والصمت التلقائي أثناء الصلاة؟",
              a: "يمكنك إنشاء ختمة من 30 جزءاً ومشاركتها، كما يتيح التطبيق تفعيل كتم الصوت التلقائي أثناء أوقات الصلاة على أندرويد 8.0 فأحدث.",
            },
            {
              appId: "khayal",
              q: "هل يدعم تطبيق خيال أقلام الرسم (Wacom / Huion) على ويندوز؟",
              a: "نعم، يدعم خيال حساسية الضغط والميل عبر Windows Ink وأغلب أقلام الرسم الاحترافية على ويندوز 10 و 11.",
            },
            {
              appId: "khayal",
              q: "ما هي متطلبات تشغيل تطبيق خيال على ويندوز؟",
              a: "يعمل خيال على نظام ويندوز 10 أو 11 (64-بت) مع كارت شاشة يدعم DirectX 12 لتشغيل محرك الرسم بسلاسة.",
            },
            {
              appId: "baseera",
              q: "كيف أتابع تقدم طفلي في تطبيق بصيرة؟",
              a: "يحتفظ التطبيق بسجل القراءة والتمارين محلياً على الجهاز داخل لوحة الأهل والمختصين بدون الحاجة لإنشاء حساب.",
            },
            {
              appId: "baseera",
              q: "هل يعمل تطبيق بصيرة على الهواتف والأجهزة اللوحية؟",
              a: "نعم، بصيرة مصمم للعمل على الهواتف والأجهزة اللوحية بنظام أندرويد 8.0 فأحدث مع واجهة مريحة للأطفال.",
            },
            {
              appId: "shams-radio",
              q: "كيف أضيف رابط محطة إذاعية مخصصة في راديو شمس؟",
              a: "من قائمة المحطات اختر (إضافة رابط بث)، ثم الصق رابط البث المباشر (MP3/AAC) وسيُحفظ في مفضلتك على أندرويد وويندوز.",
            },
            {
              appId: "shams-radio",
              q: "هل تتزامن المحطات المفضلة بين أندرويد وويندوز؟",
              a: "يمكنك تصدير واستيراد قائمة المحطات المخصصة بسهولة، ويعمل التطبيق محلياً بدون إجبارك على تسجيل حساب سحابي.",
            },
            {
              appId: "general",
              q: "كيف أتحقق من سلامة ملفات التحميل لتطبيقات الشمس؟",
              a: "جميع الإصدارات الرسمية موقّعة ومرفقة ببصمة التحقق (SHA-256) في صفحة التحقق (/verify) لضمان عدم تعديل الملف.",
            },
            {
              appId: "general",
              q: "هل تجمع تطبيقات الشمس بياناتي الشخصية أو تتبع استخدامي؟",
              a: "لا؛ نبني تطبيقاتنا بمبدأ الخصوصية أولاً والعمل بدون إنترنت، ولا نجمع بيانات استخدام شخصية أو نعرض إعلانات.",
            },
          ]
        : [
            {
              appId: "watazawwadu",
              q: "Does Watazawwadu work completely offline?",
              a: "Yes. The Uthmani Mushaf, Adhkar, Tasbih, and prayer times work 100% offline, and audio recitations can be cached locally.",
            },
            {
              appId: "watazawwadu",
              q: "How do group Khatmahs and smart auto-silence work?",
              a: "You can organize 30-Juz group Khatmahs and enable automatic ringer silencing during prayer times on Android 8.0+.",
            },
            {
              appId: "khayal",
              q: "Does Khayal support drawing tablets (Wacom / Huion) on Windows?",
              a: "Yes. Khayal supports full pressure and tilt sensitivity via Windows Ink on Windows 10 and 11.",
            },
            {
              appId: "khayal",
              q: "What are the system requirements for Khayal?",
              a: "Khayal requires Windows 10 or 11 (64-bit) with a DirectX 12 capable GPU for smooth hardware-accelerated rendering.",
            },
            {
              appId: "baseera",
              q: "How is a child's progress stored in Baseera?",
              a: "All reading sessions and syllable progress are stored locally on the Android device with zero cloud accounts required.",
            },
            {
              appId: "baseera",
              q: "Is Baseera optimized for both phones and tablets?",
              a: "Yes. Baseera runs on Android 8.0+ and adapts cleanly to both smartphones and tablets.",
            },
            {
              appId: "shams-radio",
              q: "Can I add custom stream URLs to Shams Radio?",
              a: "Yes. Open the Stations menu, choose Add Stream URL, and paste any valid MP3/AAC stream link on Android or Windows.",
            },
            {
              appId: "shams-radio",
              q: "Do I need an account to use Shams Radio on Android and Windows?",
              a: "No account is required. Your stations and preferences stay local on your device.",
            },
            {
              appId: "general",
              q: "How can I verify the integrity of downloaded installers?",
              a: "Every official release includes a SHA-256 checksum that you can verify directly on our Verify page (/verify).",
            },
            {
              appId: "general",
              q: "Do Shamsgiyat apps collect personal data or show ads?",
              a: "No. Our applications are built offline-first and privacy-first with zero ads and zero personal tracking.",
            },
          ],
    [isAr]
  );

  const countByApp = useMemo(() => {
    const counts = new Map<string, number>();
    counts.set("all", faqs.length);
    for (const item of faqs) {
      counts.set(item.appId, (counts.get(item.appId) ?? 0) + 1);
    }
    return counts;
  }, [faqs]);

  const filterCategories = useMemo(
    () => [
      { id: "all", label: isAr ? "كل الأسئلة" : "All Questions" },
      ...SHAMS_APPS.map((app) => ({
        id: app.id,
        label: appNameById.get(app.id) ?? app.name,
      })),
      {
        id: "general",
        label: appNameById.get("general") ?? (isAr ? "عام" : "General"),
      },
    ],
    [isAr, appNameById]
  );

  const filteredFaqs = useMemo(() => {
    const q = faqQuery.trim().toLowerCase();
    return faqs.filter((item) => {
      const matchApp = faqApp === "all" || item.appId === faqApp;
      const matchText =
        !q ||
        item.q.toLowerCase().includes(q) ||
        item.a.toLowerCase().includes(q);
      return matchApp && matchText;
    });
  }, [faqs, faqApp, faqQuery]);

  const jumpToFormWithApp = (appId: string) => {
    if (appId !== "all") {
      setSelectedAppId(appId);
    }
    formSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <EditorialPageShell
      index="06"
      eyebrow={isAr ? "الدعم الفني والاقتراحات" : "Support & Feedback"}
      title={isAr ? "مركز الدعم والتواصل" : "Support & Feedback"}
      subtitle={
        isAr
          ? "أرسل بلاغ عطل، اقترح ميزة جديدة، أو تصفح الأسئلة الشائعة لتطبيقات الشمس للبرمجيات."
          : "Report an issue, suggest a feature, or browse answers for Shamsgiyat applications."
      }
    >
      <div className="space-y-16">
        {/* Top Block: Direct Support Form (Split 2-Column) */}
        <section ref={formSectionRef} className="scroll-mt-24">
          <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-terracotta mb-4">
            {isAr ? "أرسل رسالة أو اقتراحاً" : "Direct Support & Suggestions"}
          </h2>
          <SupportForm
            layout="split"
            selectedAppId={selectedAppId}
            onAppChange={setSelectedAppId}
          />
        </section>

        {/* Bottom Block: Editorial 2-Column FAQ (Sticky Filter Sidebar + Single-Column Accordion) */}
        <section className="border-t border-hairline pt-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Sidebar (Right in RTL): Heading, Search, Vertical App Filters */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
              <div className="space-y-2">
                <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-terracotta">
                  {isAr ? "الأسئلة الشائعة (FAQ)" : "Frequently Asked Questions"}
                </h2>
                <p className="text-sm text-ink-3 leading-relaxed">
                  {isAr
                    ? "إجابات سريعة حول التشغيل أوفلاين، المتطلبات، والخصوصية لكل تطبيق."
                    : "Quick answers on offline usage, requirements, and privacy across our apps."}
                </p>
              </div>

              {/* Search Input */}
              <div className="flex items-center gap-2 rounded-xl border border-hairline bg-card px-3.5 py-2.5 focus-within:border-terracotta transition-colors">
                <Search className="h-4 w-4 text-terracotta shrink-0" />
                <input
                  type="text"
                  value={faqQuery}
                  onChange={(e) => setFaqQuery(e.target.value)}
                  placeholder={isAr ? "ابحث في الأسئلة..." : "Search FAQ..."}
                  className="w-full bg-transparent text-xs text-ink placeholder:text-ink-3 focus:outline-none"
                />
                {faqQuery && (
                  <button
                    type="button"
                    onClick={() => setFaqQuery("")}
                    aria-label={isAr ? "مسح البحث" : "Clear search"}
                    className="text-ink-3 hover:text-terracotta cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Vertical Category List with Counts */}
              <div className="space-y-1.5">
                {filterCategories.map((cat) => {
                  const isActive = faqApp === cat.id;
                  const count = countByApp.get(cat.id) ?? 0;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setFaqApp(cat.id)}
                      className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-xs transition-colors cursor-pointer ${
                        isActive
                          ? "bg-terracotta text-cream font-medium"
                          : "border border-hairline bg-card text-ink-2 hover:border-terracotta hover:text-ink"
                      }`}
                    >
                      <span>{cat.label}</span>
                      <span
                        className={`font-mono text-[11px] tabular-nums ${
                          isActive ? "text-cream/90" : "text-ink-3"
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Main FAQ List (Left in RTL): Single-column Editorial Accordion */}
            <div className="lg:col-span-8 space-y-3">
              {filteredFaqs.length === 0 ? (
                <div className="rounded-2xl border border-hairline bg-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-sm text-ink-3">
                    {isAr
                      ? "لا توجد أسئلة مطابقة لبحثك."
                      : "No matching FAQ entries."}
                  </p>
                  <button
                    type="button"
                    onClick={() => jumpToFormWithApp(faqApp)}
                    className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-full border border-hairline px-4 py-2 font-mono text-xs text-terracotta hover:border-terracotta transition-colors cursor-pointer"
                  >
                    <span>
                      {isAr
                        ? "لم تجد إجابتك؟ أرسل رسالة"
                        : "Didn't find an answer? Ask us"}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                filteredFaqs.map((item, idx) => {
                  const isOpen =
                    openFaq === item.q || (openFaq === null && idx === 0);
                  const appLabel = appNameById.get(item.appId);
                  const numLabel = String(idx + 1).padStart(2, "0");

                  return (
                    <div
                      key={item.q}
                      className={`rounded-2xl border bg-card overflow-hidden transition-colors ${
                        isOpen ? "border-terracotta/50" : "border-hairline"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? "__none__" : item.q)}
                        className="flex w-full items-center justify-between gap-4 p-5 text-start cursor-pointer"
                      >
                        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                          <span
                            dir="ltr"
                            className="font-mono text-xs text-terracotta/80 tabular-nums shrink-0 mt-1 sm:mt-0"
                          >
                            {numLabel}
                          </span>
                          <div className="flex flex-col sm:flex-row sm:items-center gap-2 min-w-0">
                            <h3 className="font-serif text-lg font-medium text-ink leading-snug">
                              {item.q}
                            </h3>
                            {appLabel && (
                              <span className="inline-block self-start sm:self-auto shrink-0 rounded-full border border-hairline bg-page px-2.5 py-0.5 font-mono text-[10px] text-ink-3">
                                {appLabel}
                              </span>
                            )}
                          </div>
                        </div>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-terracotta transition-transform duration-200 ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      {isOpen && (
                        <div className="px-5 pb-5 border-t border-hairline pt-3.5 space-y-3 sm:ps-12">
                          <p className="text-sm leading-relaxed text-ink-3">
                            {item.a}
                          </p>
                          <button
                            type="button"
                            onClick={() => jumpToFormWithApp(item.appId)}
                            className="inline-flex items-center gap-1 font-mono text-[11px] text-terracotta hover:underline cursor-pointer"
                          >
                            <span>
                              {isAr
                                ? `أرسل رسالة بخصوص ${appLabel ?? "هذا التطبيق"}`
                                : `Ask about ${appLabel ?? "this app"}`}
                            </span>
                            <ArrowUpRight className="h-3 w-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </section>
      </div>
    </EditorialPageShell>
  );
}
