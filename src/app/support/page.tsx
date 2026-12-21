"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  History,
  Link2,
  MessageSquare,
  Search,
  ShieldCheck,
  WifiOff,
  X,
} from "lucide-react";
import { EditorialPageShell } from "@/components/EditorialPageShell";
import { SupportForm } from "@/components/SupportForm";
import { useLanguage } from "@/components/LanguageProvider";
import { getLocalizedApp, SHAMS_APPS } from "@/data/apps";

interface FaqItem {
  id: string;
  appId: string;
  q: string;
  a: string;
}

const FAQ_VALID_APP_IDS = new Set([
  "all",
  ...SHAMS_APPS.map((a) => a.id),
  "general",
]);

export default function SupportPage() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const faqSectionRef = useRef<HTMLElement>(null);
  const formSectionRef = useRef<HTMLElement>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [selectedAppId, setSelectedAppId] = useState<string>(
    SHAMS_APPS[0]?.id ?? "watazawwadu"
  );
  const [prefilledSubject, setPrefilledSubject] = useState<string>("");
  const [initialTypeIndex, setInitialTypeIndex] = useState<number | undefined>(
    undefined
  );
  const [openFaq, setOpenFaq] = useState<string | null>(null);
  const [faqApp, setFaqApp] = useState<string>("all");
  const [faqQuery, setFaqQuery] = useState("");
  const [copiedFaqId, setCopiedFaqId] = useState<string | null>(null);
  const copyFaqTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyFaqTimerRef.current) window.clearTimeout(copyFaqTimerRef.current);
    };
  }, []);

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
              id: "watazawwadu-offline",
              appId: "watazawwadu",
              q: "هل يعمل تطبيق وتزودوا بدون اتصال بالإنترنت؟",
              a: "نعم، المصحف الشريف والأذكار والمسبحة ومواقيت الصلاة تعمل بالكامل بدون إنترنت، ويمكنك تحميل التلاوات الصوتية للاستماع أوفلاين.",
            },
            {
              id: "watazawwadu-khatmah",
              appId: "watazawwadu",
              q: "كيف تعمل الختمة الجماعية والصمت التلقائي أثناء الصلاة؟",
              a: "يمكنك إنشاء ختمة من 30 جزءاً ومشاركتها، كما يتيح التطبيق تفعيل كتم الصوت التلقائي أثناء أوقات الصلاة على أندرويد 8.0 فأحدث.",
            },
            {
              id: "khayal-tablets",
              appId: "khayal",
              q: "هل يدعم تطبيق خيال أقلام الرسم (Wacom / Huion) على ويندوز؟",
              a: "نعم، يدعم خيال حساسية الضغط والميل عبر Windows Ink وأغلب أقلام الرسم الاحترافية على ويندوز 10 و 11.",
            },
            {
              id: "khayal-requirements",
              appId: "khayal",
              q: "ما هي متطلبات تشغيل تطبيق خيال على ويندوز؟",
              a: "يعمل خيال على نظام ويندوز 10 أو 11 (64-بت) مع كارت شاشة يدعم DirectX 12 لتشغيل محرك الرسم بسلاسة.",
            },
            {
              id: "baseera-progress",
              appId: "baseera",
              q: "كيف أتابع تقدم طفلي في تطبيق بصيرة؟",
              a: "يحتفظ التطبيق بسجل القراءة والتمارين محلياً على الجهاز داخل لوحة الأهل والمختصين بدون الحاجة لإنشاء حساب.",
            },
            {
              id: "baseera-devices",
              appId: "baseera",
              q: "هل يعمل تطبيق بصيرة على الهواتف والأجهزة اللوحية؟",
              a: "نعم، بصيرة مصمم للعمل على الهواتف والأجهزة اللوحية بنظام أندرويد 8.0 فأحدث مع واجهة مريحة للأطفال.",
            },
            {
              id: "shams-radio-custom",
              appId: "shams-radio",
              q: "كيف أضيف رابط محطة إذاعية مخصصة في راديو شمس؟",
              a: "من قائمة المحطات اختر (إضافة رابط بث)، ثم الصق رابط البث المباشر (MP3/AAC) وسيُحفظ في مفضلتك على أندرويد وويندوز.",
            },
            {
              id: "shams-radio-sync",
              appId: "shams-radio",
              q: "هل تتزامن المحطات المفضلة بين أندرويد وويندوز؟",
              a: "يمكنك تصدير واستيراد قائمة المحطات المخصصة بسهولة، ويعمل التطبيق محلياً بدون إجبارك على تسجيل حساب سحابي.",
            },
            {
              id: "general-verify",
              appId: "general",
              q: "كيف أتحقق من سلامة ملفات التحميل لتطبيقات الشمس؟",
              a: "جميع الإصدارات الرسمية موقّعة ومرفقة ببصمة التحقق (SHA-256) في صفحة التحقق (/verify) لضمان عدم تعديل الملف.",
            },
            {
              id: "general-privacy",
              appId: "general",
              q: "هل تجمع تطبيقات الشمس بياناتي الشخصية أو تتبع استخدامي؟",
              a: "لا؛ نبني تطبيقاتنا بمبدأ الخصوصية أولاً والعمل بدون إنترنت، ولا نجمع بيانات استخدام شخصية أو نعرض إعلانات.",
            },
          ]
        : [
            {
              id: "watazawwadu-offline",
              appId: "watazawwadu",
              q: "Does Watazawwadu work completely offline?",
              a: "Yes. The Uthmani Mushaf, Adhkar, Tasbih, and prayer times work 100% offline, and audio recitations can be cached locally.",
            },
            {
              id: "watazawwadu-khatmah",
              appId: "watazawwadu",
              q: "How do group Khatmahs and smart auto-silence work?",
              a: "You can organize 30-Juz group Khatmahs and enable automatic ringer silencing during prayer times on Android 8.0+.",
            },
            {
              id: "khayal-tablets",
              appId: "khayal",
              q: "Does Khayal support drawing tablets (Wacom / Huion) on Windows?",
              a: "Yes. Khayal supports full pressure and tilt sensitivity via Windows Ink on Windows 10 and 11.",
            },
            {
              id: "khayal-requirements",
              appId: "khayal",
              q: "What are the system requirements for Khayal?",
              a: "Khayal requires Windows 10 or 11 (64-bit) with a DirectX 12 capable GPU for smooth hardware-accelerated rendering.",
            },
            {
              id: "baseera-progress",
              appId: "baseera",
              q: "How is a child's progress stored in Baseera?",
              a: "All reading sessions and syllable progress are stored locally on the Android device with zero cloud accounts required.",
            },
            {
              id: "baseera-devices",
              appId: "baseera",
              q: "Is Baseera optimized for both phones and tablets?",
              a: "Yes. Baseera runs on Android 8.0+ and adapts cleanly to both smartphones and tablets.",
            },
            {
              id: "shams-radio-custom",
              appId: "shams-radio",
              q: "Can I add custom stream URLs to Shams Radio?",
              a: "Yes. Open the Stations menu, choose Add Stream URL, and paste any valid MP3/AAC stream link on Android or Windows.",
            },
            {
              id: "shams-radio-sync",
              appId: "shams-radio",
              q: "Do I need an account to use Shams Radio on Android and Windows?",
              a: "No account is required. Your stations and preferences stay local on your device.",
            },
            {
              id: "general-verify",
              appId: "general",
              q: "How can I verify the integrity of downloaded installers?",
              a: "Every official release includes a SHA-256 checksum that you can verify directly on our Verify page (/verify).",
            },
            {
              id: "general-privacy",
              appId: "general",
              q: "Do Shamsgiyat apps collect personal data or show ads?",
              a: "No. Our applications are built offline-first and privacy-first with zero ads and zero personal tracking.",
            },
          ],
    [isAr]
  );

  // Deep linking: ?app=khayal&type=bug&open=1&faq=khayal-tablets
  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      const params = new URLSearchParams(window.location.search);
      const appParam = params.get("app")?.toLowerCase();
      const typeParam = params.get("type")?.toLowerCase();
      const openParam = params.get("open");
      const faqParam = params.get("faq")?.toLowerCase();

      if (appParam && FAQ_VALID_APP_IDS.has(appParam)) {
        setFaqApp(appParam);
        if (appParam !== "all") {
          setSelectedAppId(appParam);
        }
      }

      if (typeParam === "bug" || typeParam === "support") {
        setInitialTypeIndex(0);
      } else if (typeParam === "feature" || typeParam === "idea") {
        setInitialTypeIndex(1);
      } else if (typeParam === "general" || typeParam === "inquiry") {
        setInitialTypeIndex(2);
      }

      if (faqParam) {
        const matched = faqs.find((f) => f.id === faqParam);
        if (matched) {
          setFaqApp("all");
          setOpenFaq(matched.id);
          window.setTimeout(() => {
            document
              .getElementById(`faq-${matched.id}`)
              ?.scrollIntoView({ behavior: "smooth", block: "center" });
          }, 120);
        }
      } else if (openParam === "1" || openParam === "true" || typeParam) {
        setFormOpen(true);
        window.setTimeout(() => {
          formSectionRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }, 120);
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, [faqs]);

  const handleCopyFaqLink = async (faqId: string) => {
    try {
      const url = `${window.location.origin}${window.location.pathname}?faq=${encodeURIComponent(faqId)}`;
      await navigator.clipboard.writeText(url);
      setCopiedFaqId(faqId);
      if (copyFaqTimerRef.current) window.clearTimeout(copyFaqTimerRef.current);
      copyFaqTimerRef.current = window.setTimeout(
        () => setCopiedFaqId(null),
        2000
      );
    } catch {
      // clipboard blocked
    }
  };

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

  const jumpToFormWithApp = (appId: string, subjectHint?: string) => {
    if (appId !== "all") {
      setSelectedAppId(appId);
    }
    if (subjectHint) {
      setPrefilledSubject(subjectHint);
    }
    setFormOpen(true);
    requestAnimationFrame(() => {
      formSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  };

  const jumpToGeneralFaq = () => {
    setFaqApp("general");
    setFaqQuery("");
    setOpenFaq(null);
    faqSectionRef.current?.scrollIntoView({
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
          ? "تصفح الأسئلة الشائعة أولاً لإجابات سريعة، أو أرسل بلاغ عطل أو اقتراح ميزة جديدة لتطبيقات الشمس للبرمجيات."
          : "Browse frequently asked questions first for quick answers, or report an issue and suggest features."
      }
    >
      <div className="space-y-16">
        {/* Top Block: Editorial 2-Column FAQ (Sticky Filter Sidebar + Single-Column Accordion) */}
        <section ref={faqSectionRef} className="scroll-mt-24">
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
                  onKeyDown={(e) => {
                    if (e.key === "Escape" && faqQuery) {
                      setFaqQuery("");
                    }
                  }}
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
                      onClick={() => {
                        setFaqApp(cat.id);
                        setOpenFaq(null);
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-xs transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer ${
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
              {(faqQuery.trim() || faqApp !== "all") && (
                <div className="flex items-center justify-between gap-3 px-1 pb-1 font-mono text-[11px] text-ink-3">
                  <span>
                    {isAr
                      ? `عرض ${filteredFaqs.length} من أصل ${faqs.length} أسئلة`
                      : `Showing ${filteredFaqs.length} of ${faqs.length} questions`}
                  </span>
                  {faqQuery.trim() && (
                    <span className="hidden sm:inline text-[10px] text-ink-3/70">
                      {isAr ? "اضغط Esc للمسح" : "Press Esc to clear"}
                    </span>
                  )}
                </div>
              )}

              {filteredFaqs.length === 0 ? (
                <div
                  key={`empty:${faqApp}:${faqQuery.trim().toLowerCase()}`}
                  className="faq-item-enter rounded-2xl border border-hairline bg-card p-8 flex flex-col items-center text-center gap-4"
                >
                  <svg
                    viewBox="0 0 64 64"
                    className="h-11 w-11 text-terracotta/80"
                    fill="none"
                    aria-hidden="true"
                  >
                    <circle cx="32" cy="32" r="24" stroke="var(--nf-orbit)" strokeWidth="1" strokeDasharray="3 5" />
                    <circle cx="32" cy="32" r="14" stroke="var(--nf-orbit)" strokeWidth="1" />
                    <line x1="32" y1="6" x2="32" y2="58" stroke="var(--nf-orbit-soft)" strokeWidth="0.9" />
                    <line x1="6" y1="32" x2="58" y2="32" stroke="var(--nf-orbit-soft)" strokeWidth="0.9" />
                    <circle cx="44" cy="20" r="2.6" fill="var(--nf-accent)" />
                    <circle cx="32" cy="32" r="2" fill="var(--nf-accent)" opacity="0.5" />
                  </svg>
                  <p className="max-w-md text-sm leading-relaxed text-ink-2">
                    {isAr ? (
                      <>
                        لم يلتقط الأسطرلاب إجابة لـ{" "}
                        <span className="font-mono text-terracotta">
                          &ldquo;{faqQuery.trim()}&rdquo;
                        </span>
                        . أرسل سؤالك مباشرة وسنرد عليك.
                      </>
                    ) : (
                      <>
                        The astrolabe found no answer for{" "}
                        <span className="font-mono text-terracotta">
                          &ldquo;{faqQuery.trim()}&rdquo;
                        </span>
                        . Send it directly and we&rsquo;ll reply.
                      </>
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={() => jumpToFormWithApp(faqApp, faqQuery.trim())}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--btn-primary-bg)] px-5 py-2.5 font-mono text-xs text-[var(--btn-primary-fg)] hover:bg-terracotta transition-colors cursor-pointer"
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
                    openFaq === item.id || (openFaq === null && idx === 0);
                  const appLabel = appNameById.get(item.appId);
                  const numLabel = String(idx + 1).padStart(2, "0");

                  return (
                    <div
                      id={`faq-${item.id}`}
                      key={`${faqApp}:${faqQuery.trim().toLowerCase()}:${item.id}`}
                      style={{
                        animationDelay: `${Math.min(idx, 6) * 40}ms`,
                      }}
                      className={`faq-item-enter rounded-2xl border bg-card overflow-hidden transition-[border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isOpen
                          ? "border-terracotta/50 shadow-sm"
                          : "border-hairline hover:border-hairline/80"
                      }`}
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaq(isOpen ? "__none__" : item.id)}
                        className="flex w-full items-center justify-between gap-4 p-5 text-start cursor-pointer"
                      >
                        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                          <span
                            dir="ltr"
                            className={`font-mono text-xs tabular-nums shrink-0 mt-1 sm:mt-0 transition-colors duration-300 ${
                              isOpen ? "text-terracotta" : "text-terracotta/60"
                            }`}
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
                          className={`h-4 w-4 shrink-0 text-terracotta transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      <div
                        aria-hidden={!isOpen}
                        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isOpen
                            ? "grid-rows-[1fr] opacity-100"
                            : "grid-rows-[0fr] opacity-0"
                        }`}
                      >
                        <div className="overflow-hidden">
                          <div
                            className={`px-5 pb-5 border-t border-hairline pt-3.5 space-y-3 sm:ps-12 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                              isOpen ? "translate-y-0" : "-translate-y-1.5"
                            }`}
                          >
                            <p className="text-sm leading-relaxed text-ink-3">
                              {item.a}
                            </p>
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <button
                                type="button"
                                tabIndex={isOpen ? 0 : -1}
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

                              <button
                                type="button"
                                tabIndex={isOpen ? 0 : -1}
                                onClick={() => handleCopyFaqLink(item.id)}
                                className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-page px-2.5 py-1 font-mono text-[10px] text-ink-3 transition-colors hover:border-terracotta hover:text-terracotta cursor-pointer"
                              >
                                {copiedFaqId === item.id ? (
                                  <>
                                    <Check
                                      className="h-3 w-3 text-terracotta"
                                      aria-hidden="true"
                                    />
                                    <span>
                                      {isAr ? "تم نسخ الرابط" : "Link copied"}
                                    </span>
                                  </>
                                ) : (
                                  <>
                                    <Link2
                                      className="h-3 w-3"
                                      aria-hidden="true"
                                    />
                                    <span>
                                      {isAr ? "نسخ رابط السؤال" : "Copy link"}
                                    </span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </section>

        {/* Bottom Block: Self-Service Strip + Collapsible Support Form */}
        <section
          ref={formSectionRef}
          className="scroll-mt-24 border-t border-hairline pt-12 space-y-6"
        >
          {/* #3 Quick Self-Service Strip */}
          <div className="space-y-3">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-terracotta">
              {isAr ? "مساعدة سريعة قبل التواصل" : "Quick Self-Service"}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Link
                href="/verify"
                className="group rounded-2xl border border-hairline bg-card p-4 transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-terracotta/50"
              >
                <div className="flex items-center justify-between text-terracotta mb-2">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
                <h3 className="text-sm font-medium text-ink">
                  {isAr ? "تحقق من سلامة الملفات" : "Verify Downloads"}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-3">
                  {isAr
                    ? "تأكد من بصمة SHA-256 الرسمية لكل إصدار."
                    : "Check official SHA-256 checksums for every release."}
                </p>
              </Link>

              <Link
                href="/changelog"
                className="group rounded-2xl border border-hairline bg-card p-4 transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-terracotta/50"
              >
                <div className="flex items-center justify-between text-terracotta mb-2">
                  <History className="h-4 w-4" aria-hidden="true" />
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
                <h3 className="text-sm font-medium text-ink">
                  {isAr ? "سجل التحديثات" : "Release Changelog"}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-3">
                  {isAr
                    ? "اطّلع على أحدث الإصدارات والإصلاحات."
                    : "See the latest versions and bug fixes."}
                </p>
              </Link>

              <button
                type="button"
                onClick={jumpToGeneralFaq}
                className="group text-start rounded-2xl border border-hairline bg-card p-4 transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-terracotta/50 cursor-pointer"
              >
                <div className="flex items-center justify-between text-terracotta mb-2">
                  <WifiOff className="h-4 w-4" aria-hidden="true" />
                  <ChevronDown className="h-3.5 w-3.5 rotate-180 opacity-60 transition-transform group-hover:-translate-y-0.5" />
                </div>
                <h3 className="text-sm font-medium text-ink">
                  {isAr ? "الخصوصية والعمل أوفلاين" : "Offline & Privacy"}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-3">
                  {isAr
                    ? "تصفح أسئلة الخصوصية والتحقق والأمان مباشرة."
                    : "Jump to privacy, verification, and offline FAQs."}
                </p>
              </button>
            </div>
          </div>

          {/* #1 Progressive Disclosure: Collapsible Direct Support Form */}
          <div className="rounded-2xl border border-hairline bg-card/60 p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-hairline bg-page text-terracotta">
                  <MessageSquare className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-serif text-xl font-medium text-ink">
                    {isAr
                      ? "لم تجد إجابتك في الأسئلة الشائعة؟"
                      : "Still didn't find your answer?"}
                  </h2>
                  <p className="mt-0.5 text-xs text-ink-3">
                    {isAr
                      ? "افتح نموذج التواصل المباشر وسنراجع رسالتك ونرد عليك خلال 24–48 ساعة."
                      : "Open the direct message form and we'll reply within 24–48 hours."}
                  </p>
                </div>
              </div>

              <button
                type="button"
                aria-expanded={formOpen}
                onClick={() => setFormOpen((prev) => !prev)}
                className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-5 py-2.5 font-mono text-xs transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer ${
                  formOpen
                    ? "border border-hairline bg-page text-ink-2 hover:border-terracotta hover:text-terracotta"
                    : "border border-terracotta/50 bg-transparent text-terracotta hover:bg-terracotta hover:text-cream"
                }`}
              >
                <span>
                  {formOpen
                    ? isAr
                      ? "إخفاء نموذج التواصل"
                      : "Hide Form"
                    : isAr
                      ? "افتح نموذج التواصل"
                      : "Open Contact Form"}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    formOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
            </div>

            <div
              aria-hidden={!formOpen}
              className={`grid transition-[grid-template-rows,opacity] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                formOpen
                  ? "grid-rows-[1fr] opacity-100 mt-6"
                  : "grid-rows-[0fr] opacity-0 mt-0"
              }`}
            >
              <div className="overflow-hidden">
                <SupportForm
                  layout="split"
                  selectedAppId={selectedAppId}
                  initialSubject={prefilledSubject}
                  initialTypeIndex={initialTypeIndex}
                  faqItems={faqs}
                  onAppChange={setSelectedAppId}
                />
              </div>
            </div>
          </div>
        </section>
      </div>
    </EditorialPageShell>
  );
}
