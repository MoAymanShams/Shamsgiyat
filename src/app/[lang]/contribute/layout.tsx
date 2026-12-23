import type { Metadata } from "next";
import { buildAlternates, isLocale } from "@/lib/i18n-routing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang: rawLang } = await params;
  const lang = isLocale(rawLang) ? rawLang : "en";
  return {
    title:
      lang === "ar"
        ? "ساهم معنا — الشمس للبرمجيات"
        : "Contribute — Shamsgiyat",
    description:
      lang === "ar"
        ? "كيف تساهم في تطوير تطبيقات الشمس للبرمجيات عبر الاختبار التجريبي، مراجعة النصوص، أو الإبلاغ عن الأخطاء."
        : "Ways to help shape Shamsgiyat apps through beta testing, bug reports, copy review, and sharing.",
    alternates: buildAlternates("/contribute", lang),
  };
}

export default function SectionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
