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
        ? "البطاقة الفنية والشكر — الشمس للبرمجيات"
        : "Credits & Colophon — Shamsgiyat",
    description:
      lang === "ar"
        ? "التقنيات والخطوط والمكتبات المفتوحة المصدر التي بُني بها موقع الشمس للبرمجيات."
        : "The open-source stack, typography, and contributors behind the Shamsgiyat website.",
    alternates: buildAlternates("/credits", lang),
  };
}

export default function SectionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
