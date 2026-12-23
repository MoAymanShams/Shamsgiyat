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
        ? "الأمان والإفصاح المسؤول — الشمس للبرمجيات"
        : "Security & Responsible Disclosure — Shamsgiyat",
    description:
      lang === "ar"
        ? "سياسة الأمان والإبلاغ السرّي عن الثغرات والتحقق من سلامة إصدارات الشمس للبرمجيات."
        : "Shamsgiyat security practices, responsible vulnerability disclosure policy, and release integrity verification.",
    alternates: buildAlternates("/security", lang),
  };
}

export default function SectionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
