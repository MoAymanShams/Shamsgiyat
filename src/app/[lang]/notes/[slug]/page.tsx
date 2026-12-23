import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocalizedNote, getNoteBySlug, STUDIO_NOTES } from "@/data/notes";
import { buildAlternates, isLocale } from "@/lib/i18n-routing";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { NoteArticleClient } from "@/components/NoteArticleClient";

export function generateStaticParams() {
  return STUDIO_NOTES.map((note) => ({ slug: note.slug }));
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
  const { slug } = await params;
  const idx = STUDIO_NOTES.findIndex((n) => n.slug === slug);

  if (idx === -1) {
    notFound();
  }

  const note = STUDIO_NOTES[idx];
  const prevNote = idx > 0 ? STUDIO_NOTES[idx - 1] : null;
  const nextNote = idx < STUDIO_NOTES.length - 1 ? STUDIO_NOTES[idx + 1] : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: note.ar.title,
    alternativeHeadline: note.en.title,
    description: note.ar.excerpt,
    datePublished: note.publishedAt,
    inLanguage: ["ar", "en"],
    url: `${SITE_URL}/notes/${note.slug}`,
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

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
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
