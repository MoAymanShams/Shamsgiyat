"use client";

import { EditorialPageShell } from "@/components/EditorialPageShell";
import { useLanguage } from "@/components/LanguageProvider";

export default function TermsPage() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";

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
          text: "تصل التحديثات الأمنية وتحسينات الأداء عبر القنوات الرسمية للموقع أو متجر Google Play، ويحق لك الحصول على الدعم الفني عبر صفحة الدعم.",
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
        {/* Sticky Table of Contents */}
        <aside className="lg:col-span-4">
          <div className="lg:sticky lg:top-28 rounded-2xl border border-hairline bg-elevated/45 p-5 space-y-3">
            <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-terracotta">
              {isAr ? "فهرس البنود" : "Table of Contents"}
            </span>
            <ul className="space-y-2">
              {clauses.map((c) => (
                <li key={c.num}>
                  <a
                    href={`#clause-${c.num}`}
                    className="flex items-center gap-2.5 text-sm text-ink-2 hover:text-terracotta transition-colors"
                  >
                    <span className="font-mono text-xs text-terracotta">
                      {c.num}
                    </span>
                    <span>{c.title}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Clauses */}
        <div className="lg:col-span-8 space-y-4">
          {clauses.map((c) => (
            <section
              key={c.num}
              id={`clause-${c.num}`}
              className="scroll-mt-28 rounded-2xl border border-hairline bg-card p-6 sm:p-8 flex flex-col sm:flex-row gap-4 sm:gap-8"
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
          ))}
        </div>
      </div>
    </EditorialPageShell>
  );
}
