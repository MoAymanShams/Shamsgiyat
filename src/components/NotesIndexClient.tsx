"use client";

import { useMemo, useState } from "react";
import { LocalizedLink as Link } from "@/components/LocalizedLink";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { EditorialPageShell } from "@/components/EditorialPageShell";
import { useLanguage } from "@/components/LanguageProvider";
import {
  getLocalizedNote,
  type NoteCategory,
  type StudioNote,
} from "@/data/notes";

type FilterValue = "all" | NoteCategory;

export function NotesIndexClient({ notes }: { notes: StudioNote[] }) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const [filter, setFilter] = useState<FilterValue>("all");

  const countByCategory = useMemo(() => {
    const counts: Record<FilterValue, number> = {
      all: notes.length,
      privacy: 0,
      design: 0,
      engineering: 0,
    };
    for (const note of notes) {
      counts[note.category] += 1;
    }
    return counts;
  }, [notes]);

  const categories: { id: FilterValue; label: string }[] = useMemo(
    () => [
      { id: "all", label: isAr ? "كل المقالات" : "All Notes" },
      { id: "privacy", label: isAr ? "الخصوصية" : "Privacy" },
      { id: "design", label: isAr ? "التصميم" : "Design" },
      { id: "engineering", label: isAr ? "الهندسة" : "Engineering" },
    ],
    [isAr]
  );

  const visibleNotes = useMemo(
    () =>
      filter === "all"
        ? notes
        : notes.filter((n) => n.category === filter),
    [filter, notes]
  );

  const featuredNote = filter === "all" ? visibleNotes[0] : null;
  const gridNotes = featuredNote ? visibleNotes.slice(1) : visibleNotes;

  return (
    <EditorialPageShell
      index="07"
      eyebrow={isAr ? "ملاحظات الاستوديو" : "Studio Notes"}
      title={isAr ? "دفتر الهندسة والتصميم" : "Engineering & Design Notes"}
      subtitle={
        isAr
          ? "مقالات قصيرة من كواليس الشمس للبرمجيات حول البناء المحلي بدون إنترنت، تصميم الواجهات الشمسية، وهندسة الخط العربي."
          : "Short essays from inside Shamsgiyat on offline-first engineering, solar interface craft, and bilingual Arabic typography."
      }
    >
      <div className="space-y-8">
        {/* Filter Bar with Live Counts */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-5">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => {
              const isActive = filter === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setFilter(cat.id)}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono text-xs transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer ${
                    isActive
                      ? "bg-terracotta text-cream shadow-sm"
                      : "border border-hairline bg-card text-ink-2 hover:border-terracotta/60 hover:text-ink"
                  }`}
                >
                  <span>{cat.label}</span>
                  <span
                    dir="ltr"
                    className={`tabular-nums text-[10px] ${
                      isActive ? "text-cream/85" : "text-ink-3"
                    }`}
                  >
                    {countByCategory[cat.id]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <p className="font-mono text-[11px] text-ink-3">
              {isAr
                ? `${visibleNotes.length} مقالات منشورة`
                : `${visibleNotes.length} published essays`}
            </p>
            <a
              href="/feed.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-card px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-2 hover:border-terracotta hover:text-terracotta transition-colors"
            >
              <span>RSS</span>
            </a>
          </div>
        </div>

        {/* Featured Lead Essay (shown on "All Notes") */}
        {featuredNote && (() => {
          const content = getLocalizedNote(featuredNote, lang);
          return (
            <Link
              key={`featured:${featuredNote.slug}`}
              href={`/notes/${featuredNote.slug}`}
              className="faq-item-enter group relative block overflow-hidden rounded-3xl border border-hairline bg-card p-7 sm:p-10 transition-[border-color,transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-terracotta/55 hover:shadow-md"
            >
              {/* Subtle decorative solar orbital arc */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 end-0 h-72 w-72 rounded-full opacity-35 blur-3xl transition-opacity duration-500 group-hover:opacity-55"
                style={{ background: "var(--nf-glow-core)" }}
              />
              <svg
                viewBox="0 0 260 260"
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -end-16 h-64 w-64 opacity-45"
                fill="none"
              >
                <circle
                  cx="130"
                  cy="130"
                  r="110"
                  stroke="var(--nf-orbit)"
                  strokeWidth="1"
                  strokeDasharray="4 6"
                />
                <circle
                  cx="130"
                  cy="130"
                  r="72"
                  stroke="var(--nf-orbit-soft)"
                  strokeWidth="1"
                />
                <circle cx="58" cy="130" r="3" fill="var(--nf-accent)" />
              </svg>

              <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                <div className="max-w-2xl space-y-4">
                  <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px] text-ink-3">
                    <span className="inline-flex items-center gap-1 rounded-full border border-terracotta/40 bg-page/70 px-2.5 py-0.5 text-[10px] text-terracotta">
                      <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                      <span>{isAr ? "مقال مميز" : "Featured"}</span>
                    </span>
                    <span dir="ltr" className="text-terracotta tabular-nums">
                      {featuredNote.index}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{content.categoryLabel}</span>
                    <span aria-hidden="true">·</span>
                    <time dateTime={featuredNote.publishedAt} dir="ltr">
                      {featuredNote.publishedAt}
                    </time>
                    <span aria-hidden="true">·</span>
                    <span>{content.readTime}</span>
                  </div>

                  <h2 className="font-serif text-3xl sm:text-4xl font-medium text-ink leading-[1.2] transition-colors duration-300 group-hover:text-terracotta">
                    {content.title}
                  </h2>

                  <p className="text-sm sm:text-base leading-relaxed text-ink-2">
                    {content.excerpt}
                  </p>
                </div>

                <span className="inline-flex shrink-0 items-center gap-2 self-start sm:self-end rounded-full border border-hairline bg-page/80 px-5 py-2.5 font-mono text-xs text-ink transition-all duration-300 group-hover:border-terracotta group-hover:bg-terracotta group-hover:text-cream">
                  <span>{isAr ? "اقرأ المقال" : "Read Essay"}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>
            </Link>
          );
        })()}

        {/* Editorial 2-Column Grid */}
        <div
          className={`grid grid-cols-1 gap-5 ${
            gridNotes.length > 1 ? "md:grid-cols-2" : ""
          }`}
        >
          {gridNotes.map((note, idx) => {
            const content = getLocalizedNote(note, lang);
            return (
              <Link
                key={`${filter}:${note.slug}`}
                href={`/notes/${note.slug}`}
                style={{ animationDelay: `${Math.min(idx + 1, 5) * 55}ms` }}
                className="faq-item-enter group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-hairline bg-card p-6 sm:p-7 transition-[border-color,transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-terracotta/50 hover:shadow-sm"
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-ink-3">
                      <span dir="ltr" className="text-terracotta tabular-nums">
                        {note.index}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{content.categoryLabel}</span>
                    </div>
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-hairline bg-page text-terracotta transition-all duration-300 group-hover:border-terracotta group-hover:bg-terracotta group-hover:text-cream">
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>

                  <h2 className="font-serif text-2xl font-medium text-ink leading-snug transition-colors duration-300 group-hover:text-terracotta">
                    {content.title}
                  </h2>

                  <p className="text-sm leading-relaxed text-ink-2">
                    {content.excerpt}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-hairline pt-4 font-mono text-[11px] text-ink-3">
                  <time dateTime={note.publishedAt} dir="ltr">
                    {note.publishedAt}
                  </time>
                  <span>{content.readTime}</span>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Quiet Suggest-a-Topic Strip */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-hairline bg-card/55 px-6 py-5">
          <div className="space-y-1">
            <p className="font-serif text-lg text-ink">
              {isAr
                ? "هل هناك موضوع هندسي أو تصميمي تحب أن نكتب عنه؟"
                : "Curious about a specific engineering or design decision?"}
            </p>
            <p className="text-xs text-ink-3">
              {isAr
                ? "نشارك تجاربنا الحقيقية من تطوير تطبيقاتنا خطوة بخطوة."
                : "We share honest notes straight from building our apps."}
            </p>
          </div>
          <Link
            href="/support?type=feature"
            className="inline-flex shrink-0 items-center gap-1.5 self-start sm:self-auto rounded-full border border-hairline bg-page px-4 py-2 font-mono text-xs text-ink-2 transition-colors hover:border-terracotta hover:text-terracotta"
          >
            <span>{isAr ? "اقترح موضوعاً" : "Suggest a topic"}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </EditorialPageShell>
  );
}
