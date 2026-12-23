"use client";

import { useEffect, useRef, useState } from "react";
import { EditorialPageShell } from "@/components/EditorialPageShell";
import { useLanguage } from "@/components/LanguageProvider";
import { scrollToTarget } from "@/lib/scroll";

export default function TermsPage() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const [activeClause, setActiveClause] = useState("01");
  const tocListRef = useRef<HTMLUListElement>(null);
  const tocItemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [tocPill, setTocPill] = useState<{
    top: number;
    height: number;
  } | null>(null);
  const [tocReady, setTocReady] = useState(false);

  useEffect(() => {
    const updatePill = () => {
      const link = tocItemRefs.current[activeClause];
      if (!link) return;
      setTocPill({
        top: link.offsetTop,
        height: link.offsetHeight,
      });
    };

    updatePill();
    const raf = window.requestAnimationFrame(() => setTocReady(true));
    window.addEventListener("resize", updatePill);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", updatePill);
    };
  }, [activeClause, lang]);

  useEffect(() => {
    const sections = ["01", "02", "03", "04"]
      .map((num) => document.getElementById(`clause-${num}`))
      .filter((el): el is HTMLElement => el !== null);
    if (sections.length === 0 || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) {
          const num = visible[0].target.id.replace("clause-", "");
          setActiveClause(num);
        }
      },
      { rootMargin: "-20% 0px -60% 0px", threshold: [0.1, 0.5] }
    );

    for (const sec of sections) observer.observe(sec);
    return () => observer.disconnect();
  }, []);

  const clauses = isAr
    ? [
        {
          num: "01",
          title: "نطاق الترخيص",
          text: "تُمنح رخصة استخدام شخصية أو مهنية لتشغيل تطبيقات الشمس للبرمجيات (وتزودوا، راديو شمس، خيال، بصيرة) على الأجهزة المتوافقة وفقاً لنوع الإصدار.",
        },
        {
          num: "02",
          title: "الملكية الفكرية والمحتوى",
          text: "جميع التصميمات والأكواد والعلامات التجارية الخاصة بـ Shamsgiyat محفوظة. أما الأعمال الإبداعية التي تنتجها أنت (مثل لوحاتك في تطبيق خيال) فهي ملكك الكامل 100%.",
        },
        {
          num: "03",
          title: "التحديثات والدعم",
          text: "تصل التحديثات الأمنية وتحسينات الأداء عبر القنوات الرسمية للموقع أو متجر جوجل بلاي، ويحق لك الحصول على الدعم الفني عبر صفحة الدعم.",
        },
        {
          num: "04",
          title: "إخلاء المسؤولية",
          text: "تُقدَّم البرمجيات كما هي مع بذل أقصى جهد هندسي لضمان الثبات والأمان، ولا تتحمل الشركة مسؤولية فقدان البيانات الناتج عن أعطال الأجهزة الخارجية.",
        },
      ]
    : [
        {
          num: "01",
          title: "License Grant",
          text: "Shamsgiyat grants you a non-exclusive license to install and use our Android and Windows applications on compatible devices in accordance with each release.",
        },
        {
          num: "02",
          title: "Intellectual Property & User Creations",
          text: "All Shamsgiyat software, branding, and visual assets remain our intellectual property. Everything you create with our tools—such as artwork painted in Khayal—belongs 100% to you.",
        },
        {
          num: "03",
          title: "Updates & Distribution",
          text: "Official updates are distributed directly from shamsstudio.dev or authorized app stores such as Google Play.",
        },
        {
          num: "04",
          title: "Limitation of Liability",
          text: "Software is provided with high engineering care; however, Shamsgiyat is not liable for data loss caused by third-party hardware failures or external modifications.",
        },
      ];

  return (
    <EditorialPageShell
      index="05"
      eyebrow={isAr ? "الشروط والأحكام" : "Terms & EULA"}
      title={isAr ? "شروط الاستخدام والترخيص" : "Terms & Licensing"}
      subtitle={
        isAr
          ? "القواعد المنظمة لاستخدام برمجيات وتطبيقات الشمس للبرمجيات."
          : "Clear licensing and usage terms for Shamsgiyat applications."
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sticky Table of Contents with sliding active indicator */}
        <aside className="lg:col-span-4">
          <div className="faq-item-enter lg:sticky lg:top-28 rounded-2xl border border-hairline bg-elevated/45 p-5 space-y-3">
            <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-terracotta">
              {isAr ? "فهرس البنود" : "Table of Contents"}
            </span>
            <div className="relative">
              {tocPill && (
                <span
                  aria-hidden="true"
                  style={{
                    transform: `translate3d(0, ${tocPill.top}px, 0)`,
                    height: `${tocPill.height}px`,
                  }}
                  className={`pointer-events-none absolute inset-x-0 top-0 rounded-xl bg-terracotta/12 border border-terracotta/25 motion-reduce:transition-none ${
                    tocReady
                      ? "transition-[transform,height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                      : ""
                  }`}
                />
              )}
              <ul ref={tocListRef} className="relative space-y-1">
              {clauses.map((c) => {
                const isActive = activeClause === c.num;
                return (
                  <li key={c.num}>
                    <a
                      ref={(el) => {
                        tocItemRefs.current[c.num] = el;
                      }}
                      href={`#clause-${c.num}`}
                      onClick={(e) => {
                        e.preventDefault();
                        setActiveClause(c.num);
                        const el = document.getElementById(`clause-${c.num}`);
                        if (el) scrollToTarget(el, { offset: -112 });
                      }}
                      className={`relative z-10 flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition-colors duration-200 ${
                        isActive
                          ? "text-ink font-medium"
                          : "text-ink-2 hover:text-terracotta"
                      }`}
                    >
                      <span className="font-mono text-xs text-terracotta">
                        {c.num}
                      </span>
                      <span>{c.title}</span>
                    </a>
                  </li>
                );
              })}
              </ul>
            </div>
          </div>
        </aside>

        {/* Clauses */}
        <div className="lg:col-span-8 space-y-4">
          {clauses.map((c, i) => {
            const isActive = activeClause === c.num;
            return (
              <section
                key={c.num}
                id={`clause-${c.num}`}
                style={{ animationDelay: `${80 + i * 55}ms` }}
                className={`faq-item-enter scroll-mt-28 rounded-2xl border bg-card p-6 sm:p-8 flex flex-col sm:flex-row gap-4 sm:gap-8 transition-colors duration-300 ${
                  isActive ? "border-terracotta/45" : "border-hairline"
                }`}
              >
                <span className="font-mono text-sm font-bold text-terracotta shrink-0">
                  {c.num}
                </span>
                <div>
                  <h2 className="font-serif text-2xl font-medium text-ink">
                    {c.title}
                  </h2>
                  <p className="mt-2 text-sm sm:text-base leading-relaxed text-ink-3">
                    {c.text}
                  </p>
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </EditorialPageShell>
  );
}
