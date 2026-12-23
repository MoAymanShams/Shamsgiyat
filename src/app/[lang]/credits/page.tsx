"use client";

import { ArrowUpRight } from "lucide-react";
import { EditorialPageShell } from "@/components/EditorialPageShell";
import { LocalizedLink as Link } from "@/components/LocalizedLink";
import { useLanguage } from "@/components/LanguageProvider";

const TECH_STACK = [
  {
    name: "Next.js 16",
    roleAr: "إطار العمل والتوليد الثابت (App Router & Turbopack)",
    roleEn: "App Router framework & static prerendering",
  },
  {
    name: "React 19",
    roleAr: "مكونات الواجهة والتفاعل",
    roleEn: "UI component architecture",
  },
  {
    name: "Tailwind CSS 4",
    roleAr: "نظام التصميم، الألوان، ودعم RTL/LTR المنطقي",
    roleEn: "Design tokens & logical RTL/LTR styling",
  },
  {
    name: "GSAP & Lenis",
    roleAr: "الحركات السينمائية والتمرير السلس",
    roleEn: "Motion choreography & smooth scrolling",
  },
  {
    name: "Three.js",
    roleAr: "المشاهد البصرية التفاعلية ثلاثية الأبعاد",
    roleEn: "Subtle interactive WebGL scenes",
  },
  {
    name: "Lucide Icons",
    roleAr: "مجموعة الأيقونات الدقيقة الموحّدة",
    roleEn: "Crisp, consistent iconography",
  },
];

const TYPE_CREDITS = [
  {
    name: "Thmanyah Serif Display / Text / Sans",
    roleAr: "العناوين والنصوص والواجهات العربية",
    roleEn: "Arabic display, editorial body, and UI",
  },
  {
    name: "Cormorant Garamond",
    roleAr: "العناوين التحريرية الإنجليزية",
    roleEn: "Latin editorial serif headings",
  },
  {
    name: "Plus Jakarta Sans",
    roleAr: "نصوص الواجهة الإنجليزية",
    roleEn: "Latin interface & body typography",
  },
  {
    name: "Space Mono",
    roleAr: "الإصدارات وبصمات SHA-256 والبيانات التقنية",
    roleEn: "Versions, SHA-256 hashes & metadata",
  },
];

export default function CreditsPage() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";

  return (
    <EditorialPageShell
      index="13"
      eyebrow={isAr ? "البطاقة الفنية والتقدير" : "Colophon & Thanks"}
      title={isAr ? "البطاقة الفنية والشكر" : "Credits & Colophon"}
      subtitle={
        isAr
          ? "توثيق بسيط للأدوات المفتوحة المصدر والخطوط التي ساهمت في بناء هذا الموقع، ولكل من دعَمنا بملاحظة أو تجربة."
          : "A quiet acknowledgment of the open-source tools, typefaces, and people who helped bring Shamsgiyat to life."
      }
    >
      <div className="space-y-12">
        {/* Stack */}
        <section className="space-y-4">
          <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-terracotta">
            {isAr ? "01 · التقنيات الأساسية" : "01 · Core Stack"}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {TECH_STACK.map((item, idx) => (
              <div
                key={item.name}
                style={{ animationDelay: `${idx * 45}ms` }}
                className="faq-item-enter rounded-2xl border border-hairline bg-card p-5 space-y-1.5"
              >
                <div className="font-mono text-sm font-bold text-ink">
                  {item.name}
                </div>
                <p className="text-xs leading-relaxed text-ink-3">
                  {isAr ? item.roleAr : item.roleEn}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Typography */}
        <section className="space-y-4 border-t border-hairline pt-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-terracotta">
              {isAr ? "02 · الخطوط المعتمدة" : "02 · Typography"}
            </h2>
            <Link
              href="/press"
              className="inline-flex items-center gap-1 font-mono text-[11px] text-ink-2 hover:text-terracotta transition-colors"
            >
              <span>{isAr ? "معاينة العينات الحية" : "View Live Specimens"}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {TYPE_CREDITS.map((font, idx) => (
              <div
                key={font.name}
                style={{ animationDelay: `${120 + idx * 45}ms` }}
                className="faq-item-enter rounded-2xl border border-hairline bg-elevated/45 p-5 space-y-1.5"
              >
                <div className="font-mono text-xs font-bold text-ink">
                  {font.name}
                </div>
                <p className="text-xs text-ink-3">
                  {isAr ? font.roleAr : font.roleEn}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Special Thanks */}
        <section
          style={{ animationDelay: "220ms" }}
          className="faq-item-enter rounded-2xl border border-hairline bg-card p-6 sm:p-8 space-y-3"
        >
          <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-terracotta">
            {isAr ? "03 · شكر وتقدير" : "03 · Thank You"}
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-ink-2 max-w-3xl">
            {isAr
              ? "خالص الشكر لكل مستخدم ومختبِر شاركنا بلاغاً، ملاحظة تصميمية، أو كلمة طيبة ساعدتنا في تحسين «وتزودوا» و«راديو شمس» و«خيال» و«بصيرة»."
              : "Sincere thanks to every user and tester who shared a bug report, design note, or kind word that helped refine Watazawwadu, Shams Radio, Khayal, and Baseera."}
          </p>
        </section>
      </div>
    </EditorialPageShell>
  );
}
