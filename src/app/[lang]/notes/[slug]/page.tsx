import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocalizedNote } from "@/data/notes";
import { getAllNotes, getNoteBySlug } from "@/lib/notes-loader";
import { buildAlternates, isLocale } from "@/lib/i18n-routing";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { NoteArticleClient } from "@/components/NoteArticleClient";

export function generateStaticParams() {
  return getAllNotes().map((note) => ({ slug: note.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/notes/[slug]">): Promise<Metadata> {
  const { lang: rawLang, slug } = await params;
  const lang = isLocale(rawLang) ? rawLang : "en";
  const note = getNoteBySlug(slug);

  if (!note) {
    return { title: lang === "ar" ? "المقال غير موجود" : "Note Not Found" };
  }

  const localized = getLocalizedNote(note, lang);
  return {
    title: localized.title,
    description: localized.excerpt,
    alternates: buildAlternates(`/notes/${note.slug}`, lang),
  };
}

async function NoteArticleLoader({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang: rawLang, slug } = await params;
  const lang = isLocale(rawLang) ? rawLang : "en";
  const isAr = lang === "ar";
  const allNotes = getAllNotes();
  const idx = allNotes.findIndex((n) => n.slug === slug);

  if (idx === -1) {
    notFound();
  }

  const note = allNotes[idx];
  const localized = getLocalizedNote(note, lang);
  const prevNote = idx > 0 ? allNotes[idx - 1] : null;
  const nextNote = idx < allNotes.length - 1 ? allNotes[idx + 1] : null;
  const pageUrl = `${SITE_URL}/${lang}/notes/${note.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: localized.title,
    alternativeHeadline: isAr ? note.en.title : note.ar.title,
    description: localized.excerpt,
    datePublished: note.publishedAt,
    inLanguage: lang,
    url: pageUrl,
    image: `${pageUrl}/opengraph-image`,
    author: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: isAr ? "الرئيسية" : "Home",
        item: `${SITE_URL}/${lang}`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: isAr ? "ملاحظات الاستوديو" : "Studio Notes",
        item: `${SITE_URL}/${lang}/notes`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: localized.title,
        item: pageUrl,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <NoteArticleClient note={note} prevNote={prevNote} nextNote={nextNote} />
    </>
  );
}

export default function NoteArticlePage({
  params,
}: PageProps<"/[lang]/notes/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-page" />}>
      <NoteArticleLoader params={params} />
    </Suspense>
  );
}
