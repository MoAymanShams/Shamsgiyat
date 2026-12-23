"use client";

import { useEffect, useRef, useState } from "react";
import { LocalizedLink as Link } from "@/components/LocalizedLink";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Link2 } from "lucide-react";
import { EditorialPageShell } from "@/components/EditorialPageShell";
import { useLanguage } from "@/components/LanguageProvider";
import { getLocalizedNote, type StudioNote } from "@/data/notes";
import { getLocalizedApp, SHAMS_APPS } from "@/data/apps";
import { copyToClipboard } from "@/lib/clipboard";
import { announce } from "@/lib/announce";

const RELATED_APP_IDS: Record<string, string[]> = {
  "offline-first": ["watazawwadu", "baseera"],
  "arabic-typography": ["khayal", "watazawwadu"],
  "solar-404": ["shams-radio"],
};

interface NoteArticleClientProps {
  note: StudioNote;
  prevNote: StudioNote | null;
  nextNote: StudioNote | null;
}

export function NoteArticleClient({
  note,
  prevNote,
  nextNote,
}: NoteArticleClientProps) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const content = getLocalizedNote(note, lang);
  const [copied, setCopied] = useState(false);
  const [activeSection, setActiveSection] = useState<string>(
    content.sections[0]?.id ?? ""
  );
  const [readProgress, setReadProgress] = useState(0);
  const articleRef = useRef<HTMLElement>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  // Track active section in the sticky Table of Contents
  useEffect(() => {
    const sections = content.sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null);
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: "-20% 0px -60% 0px", threshold: 0.1 }
    );

    for (const el of sections) observer.observe(el);
    return () => observer.disconnect();
  }, [content.sections]);

  // Subtle article-local reading progress indicator
  useEffect(() => {
    const updateProgress = () => {
      const el = articleRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(el.offsetHeight - window.innerHeight * 0.65, 1);
      const passed = Math.min(Math.max(-rect.top + window.innerHeight * 0.25, 0), total);
      setReadProgress(Math.round((passed / total) * 100));
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, []);

  const handleCopyLink = async () => {
    const ok = await copyToClipboard(window.location.href);
    if (!ok) return;
    setCopied(true);
    announce(isAr ? "تم نسخ رابط المقال" : "Article link copied");
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 2000);
  };

  const BackIcon = isAr ? ArrowRight : ArrowLeft;
  const NextIcon = isAr ? ArrowLeft : ArrowRight;

  return (
    <EditorialPageShell
      index={note.index}
      eyebrow={content.categoryLabel}
      title={content.title}
      subtitle={content.excerpt}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Sticky Editorial Side Rail (Right in RTL) */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6 order-2 lg:order-1">
          {/* Meta Card + Progress Bar */}
          <div className="rounded-2xl border border-hairline bg-card p-5 space-y-4">
            <div className="flex items-center justify-between font-mono text-[11px] text-ink-3">
              <Link
                href="/notes"
                className="inline-flex items-center gap-1.5 text-ink-2 transition-colors hover:text-terracotta"
              >
                <BackIcon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isAr ? "كل المقالات" : "All Notes"}</span>
              </Link>
              <span dir="ltr" className="tabular-nums text-terracotta">
                {readProgress}%
              </span>
            </div>

            <div className="h-1 w-full overflow-hidden rounded-full bg-page">
              <div
                className="h-full rounded-full bg-terracotta transition-[width] duration-150 ease-out"
                style={{ width: `${readProgress}%` }}
              />
            </div>

            <dl className="grid grid-cols-2 gap-3 border-t border-hairline pt-3.5 font-mono text-[11px]">
              <div>
                <dt className="text-[10px] uppercase tracking-[0.14em] text-ink-3">
                  {isAr ? "النشر" : "Published"}
                </dt>
                <dd dir="ltr" className="mt-0.5 text-ink">
                  {note.publishedAt}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.14em] text-ink-3">
                  {isAr ? "وقت القراءة" : "Read Time"}
                </dt>
                <dd className="mt-0.5 text-ink">{content.readTime}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={handleCopyLink}
              className="flex w-full items-center justify-center gap-1.5 rounded-full border border-hairline bg-page px-3.5 py-2 font-mono text-[11px] text-ink-2 transition-colors hover:border-terracotta hover:text-terracotta cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-terracotta" aria-hidden="true" />
                  <span>{isAr ? "تم نسخ رابط المقال" : "Link copied"}</span>
                </>
              ) : (
                <>
                  <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isAr ? "نسخ رابط المقال" : "Copy link"}</span>
                </>
              )}
            </button>
          </div>

          {/* Interactive Table of Contents */}
          <nav
            aria-label={isAr ? "فهرس المقال" : "On this page"}
            className="hidden lg:block rounded-2xl border border-hairline bg-card/55 p-5 space-y-3"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-terracotta">
              {isAr ? "محاور المقال" : "On This Page"}
            </p>
            <ul className="space-y-1.5">
              {content.sections.map((section, idx) => {
                const isActive = activeSection === section.id;
                return (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className={`group flex items-start gap-2.5 rounded-lg px-2.5 py-1.5 text-xs leading-snug transition-colors ${
                        isActive
                          ? "bg-page text-terracotta font-medium"
                          : "text-ink-3 hover:text-ink"
                      }`}
                    >
                      <span
                        dir="ltr"
                        className="mt-0.5 font-mono text-[10px] tabular-nums opacity-70"
                      >
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span>{section.heading}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>

        {/* Main Editorial Article Column */}
        <article
          ref={articleRef}
          className="lg:col-span-8 space-y-12 order-1 lg:order-2 max-w-[68ch]"
        >
          <div className="space-y-12">
            {content.sections.map((section, sIdx) => (
              <section
                key={section.id}
                id={section.id}
                className="scroll-mt-24 space-y-5"
              >
                <div className="flex items-baseline gap-3">
                  <span
                    dir="ltr"
                    className="font-mono text-xs text-terracotta/80 tabular-nums shrink-0"
                  >
                    {String(sIdx + 1).padStart(2, "0")}
                  </span>
                  <h2 className="font-serif text-2xl sm:text-3xl font-medium text-ink leading-snug">
                    {section.heading}
                  </h2>
                </div>

                <div className="space-y-4 text-[15px] sm:text-base leading-[1.95] text-ink-2">
                  {section.paragraphs.map((paragraph, pIdx) => (
                    <p key={pIdx}>{paragraph}</p>
                  ))}
                </div>

                {section.points && section.points.length > 0 && (
                  <ul className="space-y-2.5 rounded-2xl border border-hairline bg-card/65 p-5">
                    {section.points.map((point, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-3 text-sm leading-relaxed text-ink-2"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-terracotta"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {section.code && (
                  <div
                    dir="ltr"
                    className="overflow-hidden rounded-2xl border border-hairline bg-card"
                  >
                    <div className="flex items-center justify-between border-b border-hairline bg-page/70 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-3">
                      <span>{section.code.label}</span>
                      <span className="h-1.5 w-1.5 rounded-full bg-terracotta/70" />
                    </div>
                    <pre className="overflow-x-auto px-4 py-4 font-mono text-xs leading-relaxed text-ink">
                      <code>{section.code.content}</code>
                    </pre>
                  </div>
                )}

                {section.callout && (
                  <div className="rounded-2xl border border-terracotta/30 bg-card p-5 space-y-1.5">
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-terracotta">
                      {section.callout.label}
                    </p>
                    <p className="text-sm leading-relaxed text-ink-2">
                      {section.callout.text}
                    </p>
                  </div>
                )}

                {section.quote && (
                  <blockquote className="my-6 border-s-2 border-terracotta bg-card/65 rounded-e-2xl px-6 py-5 font-serif text-xl sm:text-2xl leading-relaxed text-ink">
                    &ldquo;{section.quote}&rdquo;
                  </blockquote>
                )}
              </section>
            ))}
          </div>

          {/* Closing Studio Card */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-hairline bg-card/70 p-6">
            <div className="space-y-1">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-terracotta">
                {isAr ? "الشمس للبرمجيات" : "Shamsgiyat Studio"}
              </p>
              <p className="font-serif text-xl text-ink">
                {isAr
                  ? "هل أعجبك المقال؟ استكشف سجل التحديثات أو شاركنا رأيك."
                  : "Enjoyed this note? Explore releases or share feedback."}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/changelog"
                className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-page px-4 py-2 font-mono text-xs text-ink-2 transition-colors hover:border-terracotta hover:text-terracotta"
              >
                <span>{isAr ? "التحديثات" : "Changelog"}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/support?type=feature"
                className="inline-flex items-center gap-1.5 rounded-full bg-terracotta px-4 py-2 font-mono text-xs text-cream transition-opacity hover:opacity-90"
              >
                <span>{isAr ? "شاركنا فكرتك" : "Share Feedback"}</span>
              </Link>
            </div>
          </div>

          {/* Related Apps */}
          {(() => {
            const relatedIds = RELATED_APP_IDS[note.slug] ?? [];
            const relatedApps = SHAMS_APPS.filter((a) =>
              relatedIds.includes(a.id)
            );
            if (relatedApps.length === 0) return null;
            return (
              <div className="rounded-2xl border border-hairline bg-card/60 p-5 sm:p-6 space-y-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-terracotta">
                  {isAr ? "تطبيقات مرتبطة بهذا المقال" : "Related Studio Apps"}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {relatedApps.map((app) => {
                    const appLoc = getLocalizedApp(app, lang);
                    return (
                      <Link
                        key={app.id}
                        href={`/apps/${app.id}`}
                        className="group flex items-center justify-between gap-3 rounded-xl border border-hairline bg-page px-4 py-3 transition-colors hover:border-terracotta/50"
                      >
                        <div className="min-w-0">
                          <div className="font-serif text-lg text-ink group-hover:text-terracotta transition-colors truncate">
                            {appLoc.name}
                          </div>
                          <div className="font-mono text-[10px] text-ink-3 truncate">
                            {appLoc.categoryLabel} · {app.version}
                          </div>
                        </div>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-terracotta" aria-hidden="true" />
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {/* Previous / Next Note Navigation */}
          {(prevNote || nextNote) && (
            <nav
              aria-label={isAr ? "مقالات أخرى" : "More notes"}
              className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-hairline pt-8"
            >
              {prevNote ? (
                <Link
                  href={`/notes/${prevNote.slug}`}
                  className="group rounded-2xl border border-hairline bg-card p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-terracotta/50 space-y-1.5"
                >
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-3">
                    <BackIcon className="h-3 w-3" aria-hidden="true" />
                    <span>{isAr ? "المقال السابق" : "Previous Note"}</span>
                  </span>
                  <p className="font-serif text-lg text-ink transition-colors group-hover:text-terracotta">
                    {getLocalizedNote(prevNote, lang).title}
                  </p>
                </Link>
              ) : (
                <div />
              )}

              {nextNote && (
                <Link
                  href={`/notes/${nextNote.slug}`}
                  className="group rounded-2xl border border-hairline bg-card p-5 text-end transition-all duration-300 hover:-translate-y-0.5 hover:border-terracotta/50 space-y-1.5"
                >
                  <span className="inline-flex items-center justify-end gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-3">
                    <span>{isAr ? "المقال التالي" : "Next Note"}</span>
                    <NextIcon className="h-3 w-3" aria-hidden="true" />
                  </span>
                  <p className="font-serif text-lg text-ink transition-colors group-hover:text-terracotta">
                    {getLocalizedNote(nextNote, lang).title}
                  </p>
                </Link>
              )}
            </nav>
          )}
        </article>
      </div>
    </EditorialPageShell>
  );
}
