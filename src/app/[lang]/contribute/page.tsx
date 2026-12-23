"use client";

import { useRef, useState } from "react";
import {
  ArrowUpRight,
  Bug,
  Check,
  FlaskConical,
  Languages,
  Share2,
} from "lucide-react";
import { EditorialPageShell } from "@/components/EditorialPageShell";
import { FloatingToast } from "@/components/FloatingToast";
import { LocalizedLink as Link } from "@/components/LocalizedLink";
import { useLanguage } from "@/components/LanguageProvider";
import { copyToClipboard } from "@/lib/clipboard";
import { announce } from "@/lib/announce";
import { SITE_URL } from "@/lib/site";

export default function ContributePage() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const [shared, setShared] = useState(false);
  const timerRef = useRef<number | null>(null);

  const shareStudio = async () => {
    const ok = await copyToClipboard(`${SITE_URL}/${lang}`);
    if (!ok) return;
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setShared(true);
    announce(isAr ? "تم نسخ رابط الاستوديو للمشاركة" : "Studio link copied");
    timerRef.current = window.setTimeout(() => {
      setShared(false);
      timerRef.current = null;
    }, 2000);
  };

  const ways = isAr
    ? [
        {
          icon: FlaskConical,
          num: "01",
          title: "اختبار النسخ التجريبية (Beta)",
          desc: "جرّب التحديثات القادمة لتطبيقات «وتزودوا» و«خيال» و«بصيرة» قبل نشرها رسمياً على جوجل بلاي وأرسل ملاحظاتك.",
          cta: "انضم كمختبِر",
          href: "/support?open=1&type=general",
        },
        {
          icon: Bug,
          num: "02",
          title: "الإبلاغ عن الأخطاء والمشكلات",
          desc: "وصف واضح لمشكلة واجهتك (نوع الجهاز وإصدار النظام) يساعدنا في إصلاحها بشكل أسرع للجميع.",
          cta: "أبلغ عن خطأ",
          href: "/support?open=1&type=bug",
        },
        {
          icon: Languages,
          num: "03",
          title: "مراجعة الصياغة والترجمة",
          desc: "نهتم بجمال اللغة العربية ودقتها بجانب الإنجليزية. لو لاحظت صياغة يمكن تحسينها، شاركنا اقتراحك.",
          cta: "اقترح تعديلاً",
          href: "/support?open=1&type=feature",
        },
        {
          icon: Share2,
          num: "04",
          title: "مشاركة التطبيقات",
          desc: "كاستوديو مصري مستقل بلا إعلانات مموّلة، وصول التطبيقات لمن يحتاجها يبدأ بمشاركتك لها مع عائلتك وأصدقائك.",
          cta: "انسخ رابط الاستوديو",
          action: "share" as const,
        },
      ]
    : [
        {
          icon: FlaskConical,
          num: "01",
          title: "Beta Testing",
          desc: "Try upcoming builds of Watazawwadu, Khayal, and Baseera ahead of public releases and share hands-on feedback.",
          cta: "Join as a Tester",
          href: "/support?open=1&type=general",
        },
        {
          icon: Bug,
          num: "02",
          title: "Bug Reports",
          desc: "A concise report with your device model and OS version helps us trace and fix issues faster for everyone.",
          cta: "Report a Bug",
          href: "/support?open=1&type=bug",
        },
        {
          icon: Languages,
          num: "03",
          title: "Arabic & English Copy Review",
          desc: "We care deeply about natural phrasing in both languages. Spotted an awkward phrase? Let us know.",
          cta: "Suggest a Refinement",
          href: "/support?open=1&type=feature",
        },
        {
          icon: Share2,
          num: "04",
          title: "Spread the Word",
          desc: "As a 100% Egyptian independent studio with zero ad spend, word-of-mouth is how our apps reach the people who need them.",
          cta: "Copy Studio Link",
          action: "share" as const,
        },
      ];

  return (
    <EditorialPageShell
      index="12"
      eyebrow={isAr ? "المجتمع والمساهمة" : "Community & Help"}
      title={isAr ? "ساهم معنا" : "Contribute"}
      subtitle={
        isAr
          ? "لا تحتاج لكتابة كود لتصنع فرقاً. هذه أبسط الطرق التي يمكنك من خلالها دعم تطبيقات الشمس للبرمجيات وتطويرها."
          : "You don't need to write code to make a difference. Here are simple ways to help Shamsgiyat grow."
      }
    >
      <div className="space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {ways.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={item.num}
                style={{ animationDelay: `${idx * 55}ms` }}
                className="faq-item-enter rounded-2xl border border-hairline bg-card p-6 sm:p-7 flex flex-col justify-between gap-6 transition-colors hover:border-terracotta/45"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="h-10 w-10 rounded-xl bg-terracotta/12 text-terracotta flex items-center justify-center">
                      <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs text-terracotta">
                      {item.num}
                    </span>
                  </div>
                  <h2 className="font-serif text-2xl font-medium text-ink">
                    {item.title}
                  </h2>
                  <p className="text-sm leading-relaxed text-ink-3">
                    {item.desc}
                  </p>
                </div>

                {item.action === "share" ? (
                  <button
                    type="button"
                    onClick={shareStudio}
                    className="inline-flex self-start items-center gap-2 rounded-full border border-hairline bg-page px-4 py-2 font-mono text-xs text-ink hover:border-terracotta hover:text-terracotta transition-colors cursor-pointer"
                  >
                    {shared ? (
                      <Check className="h-3.5 w-3.5 text-terracotta" />
                    ) : (
                      <Share2 className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {shared
                        ? isAr
                          ? "تم نسخ الرابط"
                          : "Link Copied"
                        : item.cta}
                    </span>
                  </button>
                ) : (
                  <Link
                    href={item.href}
                    className="inline-flex self-start items-center gap-1.5 rounded-full border border-hairline bg-page px-4 py-2 font-mono text-xs text-ink hover:border-terracotta hover:text-terracotta transition-colors"
                  >
                    <span>{item.cta}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                )}
              </div>
            );
          })}
        </div>

        <div
          style={{ animationDelay: "240ms" }}
          className="faq-item-enter rounded-2xl border border-hairline bg-elevated/45 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <p className="text-sm text-ink-2">
            {isAr
              ? "هل لديك فكرة لميزة جديدة أو تعاون إبداعي؟ نحب أن نسمع منك مباشرة."
              : "Have an idea for a feature or collaboration? We'd love to hear from you."}
          </p>
          <Link
            href="/support?open=1"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--btn-primary-bg)] px-5 py-2.5 font-mono text-xs text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)] transition-colors"
          >
            <span>{isAr ? "تواصل معنا مباشرة" : "Reach Out Directly"}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <FloatingToast open={shared}>
        <Check
          className="h-3.5 w-3.5 shrink-0 text-terracotta"
          aria-hidden="true"
        />
        <span>
          {isAr
            ? "تم نسخ رابط الاستوديو للمشاركة"
            : "Studio link copied to clipboard"}
        </span>
      </FloatingToast>
    </EditorialPageShell>
  );
}
