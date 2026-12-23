"use client";

import { LocalizedLink as Link } from "@/components/LocalizedLink";
import { ArrowUpRight } from "lucide-react";
import { EditorialPageShell } from "@/components/EditorialPageShell";
import { useLanguage } from "@/components/LanguageProvider";

export default function AboutPage() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";

  const roadmap = isAr
    ? [
        { q: "Q1 2027", item: "إطلاق التحديثات التلقائية (Auto-Update API) لتطبيقات ويندوز." },
        { q: "Q2 2027", item: "نشر حزم وتزودوا وبصيرة وراديو شمس على جوجل بلاي." },
        { q: "Q3 2027", item: "إطلاق نسخ تجريبية تفاعلية عبر الويب لأدوات الاستوديو." },
      ]
    : [
        { q: "Q1 2027", item: "Automated update feed (latest.json) for Windows desktop apps." },
        { q: "Q2 2027", item: "Google Play public launch for Watazawwadu, Baseera & Shams Radio." },
        { q: "Q3 2027", item: "Interactive browser previews inside dedicated app pages." },
      ];

  return (
    <EditorialPageShell
      index="09"
      eyebrow={isAr ? "عن الاستوديو" : "About Shamsgiyat"}
      title={
        isAr
          ? "برمجيات مستقلة بهوية عربية ورؤية عالمية."
          : "Independent software with warmth and precision."
      }
      subtitle={
        isAr
          ? "الشمس للبرمجيات استوديو برمجي مصري مستقل 100%، نبني تطبيقات تحترم وقتك، خصوصيتك، وذوقك البصري."
          : "Shamsgiyat is a 100% Egyptian, independently owned software studio crafting focused apps that respect your time, privacy, and visual calm."
      }
    >
      <div className="space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              label: isAr ? "الأصل" : "Origin",
              value: isAr ? "مصرية 100% · مستقلة" : "100% Egyptian · Independent",
            },
            {
              label: isAr ? "المنصات" : "Platforms",
              value: isAr ? "أندرويد · ويندوز" : "Android · Windows",
            },
            {
              label: isAr ? "المبدأ" : "Principle",
              value: isAr ? "محلي بدون تتبع" : "Local-First & Private",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-hairline bg-card p-6"
            >
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-3">
                {stat.label}
              </span>
              <div className="mt-2 font-serif text-2xl font-medium text-ink">
                {stat.value}
              </div>
            </div>
          ))}
        </div>

        <section className="rounded-2xl border border-hairline bg-elevated/45 p-8 space-y-4">
          <h2 className="font-serif text-3xl font-medium text-ink">
            {isAr ? "لماذا الشمس للبرمجيات؟" : "Why Shamsgiyat?"}
          </h2>
          <p className="text-base leading-relaxed text-ink-2">
            {isAr
              ? "نؤمن أن كل تطبيق—سواء كان حقيبة عبادة يومية مثل (وتزودوا)، أو أداة علاجية للأطفال مثل (بصيرة)، أو مساحة رسم مثل (خيال)، أو إذاعة هادئة مثل (راديو شمس)—يستحق أن يُصمم بعناية تحريرية، سرعة فائقة، وبدون إعلانات مزعجة أو تتبع خفي."
              : "We believe every application—whether a daily spiritual companion like Watazawwadu, a reading therapy tool like Baseera, a painting studio like Khayal, or a radio receiver like Shams Radio—deserves editorial care, native speed, and zero dark patterns."}
          </p>
          <div className="pt-4">
            <Link
              href="/support"
              className="inline-flex items-center gap-2 rounded-full bg-[var(--btn-primary-bg)] px-6 py-3 font-mono text-xs uppercase tracking-[0.14em] text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)] transition-colors"
            >
              <span>{isAr ? "تواصل معنا" : "Get in Touch"}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>

        {/* Public Roadmap */}
        <section>
          <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-terracotta mb-4">
            {isAr ? "خريطة الطريق القادمة" : "Upcoming Studio Roadmap"}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {roadmap.map((r) => (
              <div
                key={r.q}
                className="rounded-2xl border border-hairline bg-card p-5 space-y-2"
              >
                <span className="font-mono text-xs font-bold text-terracotta">
                  {r.q}
                </span>
                <p className="text-sm text-ink-2 leading-relaxed">{r.item}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </EditorialPageShell>
  );
}
