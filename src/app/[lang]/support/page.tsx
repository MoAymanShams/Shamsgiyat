"use client";

import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { LocalizedLink as Link } from "@/components/LocalizedLink";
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
import { FloatingToast } from "@/components/FloatingToast";
import { SupportForm } from "@/components/SupportForm";
import { useLanguage } from "@/components/LanguageProvider";
import { getLocalizedApp, SHAMS_APPS } from "@/data/apps";
import { SUPPORT_FAQS, type SupportFaqItem } from "@/data/support-faqs";
import { copyToClipboard } from "@/lib/clipboard";
import { announce } from "@/lib/announce";
import { scrollToTarget } from "@/lib/scroll";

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
  const catBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [catPill, setCatPill] = useState<{
    top: number;
    height: number;
  } | null>(null);
  const [catReady, setCatReady] = useState(false);
  const faqListInnerRef = useRef<HTMLDivElement>(null);
  const [faqListHeight, setFaqListHeight] = useState<number | null>(null);
  const [heightAnimReady, setHeightAnimReady] = useState(false);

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

  const faqs: SupportFaqItem[] = useMemo(
    () => (isAr ? SUPPORT_FAQS.ar : SUPPORT_FAQS.en),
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
    const url = `${window.location.origin}${window.location.pathname}?faq=${encodeURIComponent(faqId)}`;
    const ok = await copyToClipboard(url);
    if (!ok) return;
    setCopiedFaqId(faqId);
    announce(isAr ? "تم نسخ رابط السؤال" : "FAQ link copied");
    if (copyFaqTimerRef.current) window.clearTimeout(copyFaqTimerRef.current);
    copyFaqTimerRef.current = window.setTimeout(
      () => setCopiedFaqId(null),
      2000
    );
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

  useEffect(() => {
    const updatePill = () => {
      const btn = catBtnRefs.current[faqApp];
      if (!btn) return;
      setCatPill({ top: btn.offsetTop, height: btn.offsetHeight });
    };

    updatePill();
    const raf = window.requestAnimationFrame(() => setCatReady(true));
    window.addEventListener("resize", updatePill);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", updatePill);
    };
  }, [faqApp, lang]);

  useLayoutEffect(() => {
    const inner = faqListInnerRef.current;
    if (!inner) return;
    setFaqListHeight(inner.offsetHeight);
  }, [faqApp, faqQuery, openFaq, lang]);

  useEffect(() => {
    const inner = faqListInnerRef.current;
    if (!inner || typeof ResizeObserver === "undefined") return;
    const raf = window.requestAnimationFrame(() => setHeightAnimReady(true));
    const ro = new ResizeObserver(() => {
      setFaqListHeight(inner.offsetHeight);
    });
    ro.observe(inner);
    return () => {
      window.cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  const jumpToFormWithApp = (appId: string, subjectHint?: string) => {
    if (appId !== "all") {
      setSelectedAppId(appId);
    }
    if (subjectHint) {
      setPrefilledSubject(subjectHint);
    }
    setFormOpen(true);
    requestAnimationFrame(() => {
      if (formSectionRef.current) {
        scrollToTarget(formSectionRef.current, { offset: -96 });
      }
    });
  };

  const jumpToGeneralFaq = () => {
    setFaqApp("general");
    setFaqQuery("");
    setOpenFaq(null);
    if (faqSectionRef.current) {
      scrollToTarget(faqSectionRef.current, { offset: -96 });
    }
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

              {/* Vertical Category List with sliding pill indicator */}
              <div
                role="tablist"
                aria-label={isAr ? "تصفية الأسئلة" : "Filter FAQ categories"}
                className="relative space-y-1.5"
              >
                {catPill && (
                  <span
                    aria-hidden="true"
                    style={{
                      transform: `translate3d(0, ${catPill.top}px, 0)`,
                      height: `${catPill.height}px`,
                    }}
                    className={`pointer-events-none absolute inset-x-0 top-0 rounded-xl bg-terracotta shadow-sm motion-reduce:transition-none ${
                      catReady
                        ? "transition-[transform,height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                        : ""
                    }`}
                  />
                )}
                {filterCategories.map((cat) => {
                  const isActive = faqApp === cat.id;
                  const count = countByApp.get(cat.id) ?? 0;
                  return (
                    <button
                      key={cat.id}
                      ref={(el) => {
                        catBtnRefs.current[cat.id] = el;
                      }}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => {
                        setFaqApp(cat.id);
                        setOpenFaq(null);
                      }}
                      className={`relative z-10 flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs transition-colors duration-200 cursor-pointer ${
                        isActive
                          ? catPill
                            ? "border-transparent text-cream font-medium"
                            : "border-transparent bg-terracotta text-cream font-medium"
                          : "border-hairline bg-card/70 text-ink-2 hover:border-terracotta hover:text-ink"
                      }`}
                    >
                      <span>{cat.label}</span>
                      <span
                        className={`font-mono text-[11px] tabular-nums transition-colors duration-200 ${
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

            {/* Main FAQ List (Left in RTL): Smoothly height-animated accordion */}
            <div className="lg:col-span-8">
              <div
                style={
                  faqListHeight !== null
                    ? { height: `${faqListHeight}px` }
                    : undefined
                }
                className={`overflow-hidden ${
                  heightAnimReady ? "verify-height-anim" : ""
                }`}
              >
                <div ref={faqListInnerRef} className="space-y-3 pb-1">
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
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--btn-primary-bg)] px-5 py-2.5 font-mono text-xs text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)] transition-colors cursor-pointer"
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

      <FloatingToast open={copiedFaqId !== null}>
        <Check
          className="h-3.5 w-3.5 shrink-0 text-terracotta"
          aria-hidden="true"
        />
        <span>{isAr ? "تم نسخ رابط السؤال" : "FAQ link copied"}</span>
      </FloatingToast>
    </EditorialPageShell>
  );
}
