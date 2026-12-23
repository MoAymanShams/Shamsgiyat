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
    title: "About Shamsgiyat — 100% Egyptian · Independent",
    description: "Learn about Shamsgiyat's independent software philosophy, engineering craft, and public roadmap.",
    alternates: buildAlternates("/about", lang),
  };
}

export default function SectionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
