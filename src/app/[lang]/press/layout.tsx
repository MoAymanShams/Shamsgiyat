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
    title: "Press Kit & Brand Assets",
    description: "Official Shamsgiyat studio summary, visual marks, color tokens, and media contact.",
    alternates: buildAlternates("/press", lang),
  };
}

export default function SectionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
