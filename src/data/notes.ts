import type { StudioLang } from "@/data/i18n";

export type NoteCategory = "engineering" | "design" | "privacy";

export interface NoteCallout {
  label: string;
  text: string;
}

export interface NoteCodeBlock {
  label: string;
  content: string;
}

export interface NoteSection {
  id: string;
  heading: string;
  paragraphs: string[];
  points?: string[];
  quote?: string;
  callout?: NoteCallout;
  code?: NoteCodeBlock;
}

export interface LocalizedNote {
  title: string;
  excerpt: string;
  categoryLabel: string;
  readTime: string;
  sections: NoteSection[];
}

export interface StudioNote {
  slug: string;
  index: string;
  category: NoteCategory;
  publishedAt: string; // ISO date YYYY-MM-DD
  draft?: boolean;
  featured?: boolean;
  ar: LocalizedNote;
  en: LocalizedNote;
}

export function getLocalizedNote(
  note: StudioNote,
  lang: StudioLang
): LocalizedNote {
  return lang === "ar" ? note.ar : note.en;
}
