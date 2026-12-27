import fs from "node:fs";
import path from "node:path";
import type { LocalizedNote, NoteSection, StudioNote } from "@/data/notes";

const NOTES_DIR = path.join(process.cwd(), "content", "notes");

function normalizeSection(raw: NoteSection): NoteSection {
  const section: NoteSection = {
    id: raw.id,
    heading: raw.heading,
    paragraphs: Array.isArray(raw.paragraphs) ? raw.paragraphs : [],
  };

  if (Array.isArray(raw.points) && raw.points.length > 0) {
    section.points = raw.points;
  }
  if (raw.quote && raw.quote.trim().length > 0) {
    section.quote = raw.quote;
  }
  if (raw.callout && (raw.callout.label?.trim() || raw.callout.text?.trim())) {
    section.callout = {
      label: raw.callout.label ?? "",
      text: raw.callout.text ?? "",
    };
  }
  if (raw.code && raw.code.content?.trim()) {
    section.code = {
      label: raw.code.label ?? "",
      content: raw.code.content,
    };
  }

  return section;
}

function normalizeLocalized(raw: LocalizedNote): LocalizedNote {
  return {
    title: raw.title ?? "",
    excerpt: raw.excerpt ?? "",
    categoryLabel: raw.categoryLabel ?? "",
    readTime: raw.readTime ?? "",
    sections: Array.isArray(raw.sections)
      ? raw.sections.map(normalizeSection)
      : [],
  };
}

/**
 * Loads all studio note JSON files from `content/notes/` (managed by Keystatic).
 * Server-only helper — safe for static prerendering, sitemap, RSS, and OG images.
 */
export function getAllNotes(): StudioNote[] {
  if (!fs.existsSync(NOTES_DIR)) return [];

  const files = fs
    .readdirSync(NOTES_DIR)
    .filter((file) => file.endsWith(".json"));

  const notes: StudioNote[] = files.map((file) => {
    const rawText = fs.readFileSync(path.join(NOTES_DIR, file), "utf8");
    const parsed = JSON.parse(rawText) as Partial<StudioNote>;
    const fallbackSlug = file.replace(/\.json$/i, "");
    const rawSlug = (parsed as { slug?: unknown }).slug;
    const resolvedSlug =
      typeof rawSlug === "string" && rawSlug.trim().length > 0
        ? rawSlug
        : fallbackSlug;

    return {
      slug: resolvedSlug,
      index: parsed.index || "00",
      category: parsed.category || "engineering",
      publishedAt: parsed.publishedAt || "2026-01-01",
      draft: Boolean(parsed.draft),
      featured: Boolean(parsed.featured),
      ar: normalizeLocalized(parsed.ar as LocalizedNote),
      en: normalizeLocalized(parsed.en as LocalizedNote),
    };
  });

  return notes
    .filter((note) => !note.draft)
    .sort((a, b) => {
      if (Boolean(a.featured) !== Boolean(b.featured)) {
        return a.featured ? -1 : 1;
      }
      return a.index.localeCompare(b.index, "en", { numeric: true });
    });
}

export function getNoteBySlug(slug: string): StudioNote | undefined {
  return getAllNotes().find((note) => note.slug === slug);
}

export interface NoteSummary {
  slug: string;
  index: string;
  ar: { title: string; categoryLabel: string };
  en: { title: string; categoryLabel: string };
}

export function getNoteSummaries(): NoteSummary[] {
  return getAllNotes().map((note) => ({
    slug: note.slug,
    index: note.index,
    ar: { title: note.ar.title, categoryLabel: note.ar.categoryLabel },
    en: { title: note.en.title, categoryLabel: note.en.categoryLabel },
  }));
}
