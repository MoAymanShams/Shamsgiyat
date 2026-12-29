"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  Mail,
  Maximize2,
  MessageSquare,
  Minimize2,
  ShieldCheck,
} from "lucide-react";
import { LocalizedLink as Link } from "@/components/LocalizedLink";
import { useLanguage } from "@/components/LanguageProvider";
import { SupportForm } from "@/components/SupportForm";
import { getLocalizedApp } from "@/data/apps";
import { useApps } from "@/components/AppReleasesProvider";
import { copyToClipboard } from "@/lib/clipboard";
import { announce } from "@/lib/announce";
import { SITE_EMAIL } from "@/lib/site";

const SOCIAL_CHANNELS = [
  {
    label: "Google Play",
    href: "https://play.google.com/store/apps",
    icon: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
        <path d="M3.61 1.814L13.793 12 3.61 22.186a1.75 1.75 0 0 1-.61-1.335V3.149c0-.517.224-.99.61-1.335zm11.24 11.242l2.685 2.685-10.35 5.915 7.665-8.6zm3.67-2.097l2.92 1.669c.75.429.75 1.515 0 1.944l-2.92 1.669-2.977-2.977 2.977-2.305zM7.185 2.344l10.35 5.915-2.685 2.685-7.665-8.6z" />
      </svg>
    ),
  },
  {
    label: "GitHub",
    href: "https://github.com",
    icon: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
        <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.69-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.76 2.69 1.25 3.34.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a10.9 10.9 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.59.23 2.76.11 3.05.74.8 1.18 1.83 1.18 3.09 0 4.42-2.69 5.4-5.25 5.68.41.36.78 1.06.78 2.14 0 1.54-.01 2.79-.01 3.17 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
      </svg>
    ),
  },
  {
    label: "X",
    href: "https://x.com",
    icon: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    label: "YouTube",
    href: "https://youtube.com",
    icon: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    ),
  },
];

export function Footer() {
  const { lang, t } = useLanguage();
  const isAr = lang === "ar";
  const [expanded, setExpanded] = useState(false);
  const [showQuickForm, setShowQuickForm] = useState(false);
  const [quickFormMounted, setQuickFormMounted] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const footerRef = useRef<HTMLElement>(null);

  const triggerExpand = () => {
    if (!footerRef.current) {
      setExpanded(true);
      return;
    }
    const rect = footerRef.current.getBoundingClientRect();
    const lenis = window.__shamsLenis;

    // Step 1: Scroll first so the footer's top aligns with the viewport top
    if (rect.top > 16 && lenis) {
      lenis.scrollTo(footerRef.current, {
        duration: 0.45,
        offset: 0,
        onComplete: () => {
          // Step 2: Expand downward to fill 100vh cleanly in place
          setExpanded(true);
        },
      });
    } else if (rect.top > 16) {
      // Native-scroll fallback (balanced / minimal performance modes)
      window.scrollTo({ top: window.scrollY + rect.top, behavior: "smooth" });
      setTimeout(() => setExpanded(true), 450);
    } else {
      setExpanded(true);
    }
  };

  // Listen for direct "Contact / تواصل معنا" click from Navbar
  useEffect(() => {
    const onExpandFooter = () => triggerExpand();

    window.addEventListener("shams:expand-footer", onExpandFooter);
    return () =>
      window.removeEventListener("shams:expand-footer", onExpandFooter);
  }, []);

  // Sync Navbar visibility when Footer is expanded and fills the viewport
  useEffect(() => {
    const updateNavbarVisibility = () => {
      if (!expanded || !footerRef.current) {
        window.dispatchEvent(
          new CustomEvent("shams:footer-expanded", { detail: false })
        );
        return;
      }
      const rect = footerRef.current.getBoundingClientRect();
      const fillsScreen = rect.top <= 48;
      window.dispatchEvent(
        new CustomEvent("shams:footer-expanded", { detail: fillsScreen })
      );
    };

    updateNavbarVisibility();
    window.addEventListener("scroll", updateNavbarVisibility, { passive: true });
    return () =>
      window.removeEventListener("scroll", updateNavbarVisibility);
  }, [expanded]);

  // Keep Lenis synced when Footer expands or quick form opens
  useEffect(() => {
    if (!expanded) return;
    const lenis = window.__shamsLenis;
    const t = setTimeout(() => {
      lenis?.resize();
    }, 320);
    return () => clearTimeout(t);
  }, [expanded, showQuickForm]);

  const scrollToTop = () => {
    setExpanded(false);
    setShowQuickForm(false);
    if (window.__shamsLenis) {
      window.__shamsLenis.scrollTo(0, { duration: 1.3 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const apps = useApps();
  const featuredApp = apps[0];
  const featuredContent = getLocalizedApp(featuredApp, lang);

  return (
    <footer
      id="releases"
      ref={footerRef}
      style={{ minHeight: expanded ? "100vh" : "0px" }}
      className="relative overflow-hidden bg-[#2E130B] text-[#FAF0DC] border-t border-[#6E2E1D] flex flex-col justify-center py-14 transition-[min-height] duration-300 ease-out"
    >
      {/* Full-Bleed Nocturnal Sunset Horizon Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 w-full overflow-hidden opacity-90"
      >
        <svg
          viewBox="0 0 1200 420"
          className="mx-auto w-full max-w-5xl h-auto block"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient
              id="footerSunGrad"
              x1="600"
              y1="40"
              x2="600"
              y2="370"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#F4C7A1" stopOpacity="0.85" />
              <stop offset="55%" stopColor="#DC6B41" stopOpacity="0.62" />
              <stop offset="100%" stopColor="#6E2E1D" stopOpacity="0.08" />
            </linearGradient>
          </defs>
          <circle
            cx="600"
            cy="240"
            r="220"
            stroke="#F4C7A1"
            strokeWidth="1"
            strokeOpacity="0.2"
          />
          <circle cx="600" cy="240" r="165" fill="url(#footerSunGrad)" />
          {[252, 266, 280, 294, 308, 322, 336, 350, 364].map((y, idx) => (
            <rect
              key={y}
              x="415"
              y={y}
              width="370"
              height={4 + idx * 0.55}
              fill="#2E130B"
            />
          ))}
        </svg>

        <svg
          viewBox="0 0 1440 140"
          preserveAspectRatio="none"
          className="w-full h-24 sm:h-32 -mt-20 block"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M0 78C260 20 520 112 780 62C1040 12 1260 66 1440 34V140H0V78Z"
            fill="#1D0C07"
            fillOpacity="0.82"
          />
        </svg>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 sm:px-10 space-y-6">
        {/* Architectural Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 rounded-2xl border border-[#FAF0DC]/15 bg-[#1D0C07]/55 backdrop-blur-sm overflow-hidden">
          {/* Bento Cell 1: Studio Statement */}
          <div className="md:col-span-6 p-6 sm:p-8 border-b md:border-b-0 md:border-e border-[#FAF0DC]/15 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#F4C7A1]">
                {t.footer.eyebrow}
              </p>

              <h2
                className={`font-serif font-medium leading-tight transition-all duration-300 ${
                  expanded
                    ? "text-3xl sm:text-5xl lg:text-[3.4rem]"
                    : "text-2xl sm:text-4xl"
                }`}
              >
                {t.footer.titleStart}
                <span className="italic text-[#DC6B41]">
                  {t.footer.titleAccent}
                </span>
              </h2>
            </div>

            <p className="max-w-md text-sm leading-relaxed text-[#F4E4C8]/75">
              {t.footer.subtitle}
            </p>
          </div>

          {/* Bento Cell 2: Studio Index */}
          <div className="md:col-span-3 p-6 sm:p-8 border-b md:border-b-0 md:border-e border-[#FAF0DC]/15 space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#F4C7A1]">
              {t.footer.indexTitle}
            </p>
            <ul className="space-y-2 text-sm text-[#FAF0DC]/85">
              <li>
                <Link href="/about" className="hover:text-[#DC6B41] transition-colors">
                  {isAr ? "عن الاستوديو" : "About Studio"}
                </Link>
              </li>
              <li>
                <Link href="/notes" className="hover:text-[#DC6B41] transition-colors">
                  {isAr ? "ملاحظات الاستوديو" : "Studio Notes"}
                </Link>
              </li>
              <li>
                <Link href="/changelog" className="hover:text-[#DC6B41] transition-colors">
                  {isAr ? "سجل الإصدارات" : "Changelog"}
                </Link>
              </li>
              <li>
                <Link href="/verify" className="hover:text-[#DC6B41] transition-colors">
                  {isAr ? "التحقق SHA-256" : "Verify Checksums"}
                </Link>
              </li>
              <li>
                <Link href="/press" className="hover:text-[#DC6B41] transition-colors">
                  {isAr ? "حقيبة الصحافة" : "Press Kit"}
                </Link>
              </li>
              <li>
                <Link href="/credits" className="hover:text-[#DC6B41] transition-colors">
                  {isAr ? "البطاقة الفنية والشكر" : "Credits & Colophon"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Bento Cell 3: Support, Legal & Contact */}
          <div className="md:col-span-3 p-6 sm:p-8 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#F4C7A1]">
                {t.footer.connectTitle}
              </p>
              <ul className="space-y-2 text-sm text-[#FAF0DC]/85">
                <li>
                  <Link href="/support" className="hover:text-[#DC6B41] transition-colors">
                    {isAr ? "الدعم الفني والاقتراحات" : "Support & Feedback"}
                  </Link>
                </li>
                <li>
                  <Link href="/contribute" className="hover:text-[#DC6B41] transition-colors">
                    {isAr ? "ساهم معنا" : "Contribute"}
                  </Link>
                </li>
                <li>
                  <Link href="/security" className="hover:text-[#DC6B41] transition-colors">
                    {isAr ? "سياسة الأمان" : "Security Policy"}
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="hover:text-[#DC6B41] transition-colors">
                    {isAr ? "سياسة الخصوصية" : "Privacy Policy"}
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-[#DC6B41] transition-colors">
                    {isAr ? "شروط الاستخدام" : "Terms & EULA"}
                  </Link>
                </li>
              </ul>
            </div>

            <div className="pt-3 border-t border-[#FAF0DC]/10 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <a
                  href={`mailto:${SITE_EMAIL}`}
                  className="group inline-flex items-center gap-2 text-xs font-mono text-[#FAF0DC] hover:text-[#DC6B41] transition-colors truncate"
                >
                  <Mail className="h-3.5 w-3.5 text-[#DC6B41] shrink-0" />
                  <span className="truncate">{SITE_EMAIL}</span>
                </a>
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await copyToClipboard(SITE_EMAIL);
                    if (!ok) return;
                    setEmailCopied(true);
                    announce(isAr ? "تم نسخ البريد الإلكتروني" : "Email address copied");
                    setTimeout(() => setEmailCopied(false), 1800);
                  }}
                  aria-label={
                    emailCopied
                      ? isAr
                        ? "تم نسخ البريد الإلكتروني"
                        : "Email copied"
                      : isAr
                        ? "نسخ البريد الإلكتروني"
                        : "Copy email"
                  }
                  title={
                    emailCopied
                      ? isAr
                        ? "تم النسخ"
                        : "Copied"
                      : isAr
                        ? "نسخ البريد الإلكتروني"
                        : "Copy email"
                  }
                  className="inline-flex h-10 w-10 sm:h-7 sm:w-7 items-center justify-center rounded-md border border-[#FAF0DC]/20 text-[#F4C7A1] hover:border-[#DC6B41] hover:text-[#FAF0DC] transition-colors shrink-0 cursor-pointer"
                >
                  {emailCopied ? (
                    <Check className="h-3.5 w-3.5 text-[#DC6B41]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>

              <div className="flex flex-wrap gap-2.5 sm:gap-2">
                {SOCIAL_CHANNELS.map((ch) => (
                  <a
                    key={ch.label}
                    href={ch.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={ch.label}
                    title={ch.label}
                    className="inline-flex h-11 w-11 sm:h-8 sm:w-8 items-center justify-center rounded-full border border-[#FAF0DC]/20 bg-[#FAF0DC]/5 text-[#FAF0DC]/85 hover:border-[#DC6B41] hover:bg-[#DC6B41] hover:text-[#FAF0DC] transition-all duration-200"
                  >
                    {ch.icon}
                  </a>
                ))}
              </div>

              <p className="font-mono text-[11px] text-[#F4E4C8]/65">
                {t.footer.location}
              </p>
            </div>
          </div>

          {/* Bento Row 2: Shown only when expanded */}
          {expanded && !showQuickForm && (
            <>
              <div className="md:col-span-7 p-5 sm:px-8 border-t border-[#FAF0DC]/15 flex flex-wrap items-center justify-between gap-4">
                <p className="font-serif text-lg sm:text-xl text-[#FAF0DC]">
                  {isAr
                    ? "هل لديك اقتراح ميزة أو ملاحظة تقنية؟"
                    : "Have a feature idea or technical question?"}
                </p>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setQuickFormMounted(true);
                      setShowQuickForm(true);
                    }}
                    data-cursor="magnetic"
                    className="inline-flex items-center gap-2 rounded-full bg-[#DC6B41] px-5 py-2 font-mono text-xs uppercase tracking-[0.12em] text-[#FAF0DC] hover:bg-[#BA4F2C] transition-colors cursor-pointer"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    <span>{isAr ? "أرسل رسالة" : "Send Message"}</span>
                  </button>
                  <Link
                    href="/verify"
                    className="inline-flex items-center gap-2 rounded-full border border-[#FAF0DC]/25 px-4 py-2 font-mono text-xs uppercase tracking-[0.12em] text-[#FAF0DC] hover:border-[#DC6B41] transition-colors"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-[#DC6B41]" />
                    <span>{isAr ? "فحص الملفات" : "Verify"}</span>
                  </Link>
                </div>
              </div>

              <Link
                href={`/apps/${featuredApp.id}`}
                className="md:col-span-5 p-5 sm:px-8 border-t md:border-s border-[#FAF0DC]/15 flex items-center justify-between gap-4 hover:bg-[#FAF0DC]/5 transition-colors group"
              >
                <div className="min-w-0">
                  <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#DC6B41]">
                    {isAr ? "أحدث إصدار" : "Featured Release"} ·{" "}
                    {featuredApp.version}
                  </span>
                  <div className="mt-0.5 font-serif text-xl text-[#FAF0DC] group-hover:text-[#F4C7A1] transition-colors truncate">
                    {featuredContent.name}
                  </div>
                </div>
                <ArrowUpRight className="h-5 w-5 text-[#DC6B41] shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </>
          )}
        </div>

        {/* Inline Quick Support Form with smooth accordion & fade transition */}
        <div
          aria-hidden={!showQuickForm}
          inert={!showQuickForm}
          className={`grid transition-[grid-template-rows,opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            showQuickForm
              ? "grid-rows-[1fr] opacity-100 translate-y-0"
              : "grid-rows-[0fr] opacity-0 -translate-y-2 pointer-events-none"
          }`}
        >
          <div className="overflow-hidden">
            <div
              style={
                {
                  "--surface-card": "rgba(29, 12, 7, 0.78)",
                  "--surface-page": "rgba(22, 9, 5, 0.86)",
                  "--surface-elevated": "#251009",
                  "--ink-primary": "#FAF0DC",
                  "--ink-secondary": "#F4C7A1",
                  "--ink-tertiary": "#D4A688",
                  "--border-hairline": "rgba(244, 199, 161, 0.22)",
                  "--btn-primary-bg": "#DC6B41",
                  "--btn-primary-hover": "#BA4F2C",
                  "--btn-primary-fg": "#FAF0DC",
                  "--terracotta-text": "#E07B53",
                  color: "#FAF0DC",
                } as React.CSSProperties
              }
            >
              {quickFormMounted && <SupportForm compact layout="split" />}
            </div>
          </div>
        </div>

        {/* Bottom Controls + Editorial Wordmark */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  if (expanded) {
                    setShowQuickForm(false);
                    setExpanded(false);
                  } else {
                    triggerExpand();
                  }
                }}
                data-cursor="magnetic"
                className="inline-flex items-center gap-2 rounded-full border border-[#FAF0DC]/25 bg-[#1D0C07]/60 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F4C7A1] hover:border-[#DC6B41] hover:text-[#FAF0DC] transition-colors cursor-pointer"
              >
                {expanded ? (
                  <>
                    <Minimize2 className="h-3.5 w-3.5 text-[#DC6B41]" />
                    <span>{isAr ? "تصغير" : "Compact"}</span>
                  </>
                ) : (
                  <>
                    <Maximize2 className="h-3.5 w-3.5 text-[#DC6B41]" />
                    <span>{isAr ? "توسيع" : "Expand"}</span>
                  </>
                )}
              </button>

              {(!expanded || showQuickForm) && (
                <button
                  type="button"
                  onClick={() => {
                    const next = !showQuickForm;
                    if (next) setQuickFormMounted(true);
                    setExpanded(true);
                    setShowQuickForm(next);
                  }}
                  data-cursor="magnetic"
                  className="inline-flex items-center gap-2 rounded-full border border-[#DC6B41]/60 bg-[#DC6B41]/15 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#FAF0DC] hover:bg-[#DC6B41] transition-colors cursor-pointer"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  <span>
                    {showQuickForm
                      ? isAr
                        ? "إغلاق النموذج"
                        : "Close Form"
                      : isAr
                      ? "رسالة / دعم سريع"
                      : "Quick Support Form"}
                  </span>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={scrollToTop}
              data-cursor="magnetic"
              className="inline-flex items-center gap-2 rounded-full border border-[#FAF0DC]/20 bg-[#1D0C07]/50 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#FAF0DC]/80 hover:border-[#DC6B41] hover:text-[#DC6B41] transition-colors cursor-pointer"
            >
              <span>{isAr ? "العودة للأعلى" : "Back to Top"}</span>
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
            <div className="font-serif text-5xl sm:text-7xl lg:text-8xl font-medium tracking-tight text-[#FAF0DC]/95 leading-none select-none">
              {isAr ? "الشمس للبرمجيات" : "SHAMSGIYAT"}
            </div>
            <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#F4E4C8]/60">
              {t.footer.copyright}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
