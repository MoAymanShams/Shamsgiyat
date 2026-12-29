import type { NoteSection } from "@/data/notes";

export type DownloadUrlStatus = "https" | "http" | "local" | "invalid";

export function validateDownloadUrl(raw: string): DownloadUrlStatus {
  const trimmed = raw.trim();
  if (!trimmed) return "invalid";
  if (
    trimmed.startsWith("#") ||
    (trimmed.startsWith("/") && !trimmed.startsWith("//"))
  ) {
    return "local";
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:") return "https";
    if (parsed.protocol === "http:") return "http";
  } catch {
    return "invalid";
  }
  return "invalid";
}

export function countSectionWords(sections: NoteSection[]): number {
  let total = 0;
  for (const sec of sections) {
    const parts = [
      sec.heading,
      ...sec.paragraphs,
      ...(sec.points ?? []),
      sec.quote ?? "",
      sec.callout?.label ?? "",
      sec.callout?.text ?? "",
    ];
    for (const part of parts) {
      const words = part.trim().split(/\s+/).filter(Boolean);
      total += words.length;
    }
  }
  return total;
}

export function formatReadTime(wordCount: number, lang: "ar" | "en"): string {
  const minutes = Math.max(1, Math.round(wordCount / 180));
  if (lang === "ar") {
    if (minutes === 1) return "دقيقة قراءة";
    if (minutes === 2) return "دقيقتان قراءة";
    return `${minutes} دقائق قراءة`;
  }
  return `${minutes} min read`;
}

export function moveItem<T>(
  list: T[],
  index: number,
  direction: -1 | 1
): T[] {
  const target = index + direction;
  if (target < 0 || target >= list.length) return list;
  const copy = [...list];
  const [moved] = copy.splice(index, 1);
  copy.splice(target, 0, moved);
  return copy;
}

export interface DiffEntry {
  path: string;
  before: string;
  after: string;
}

function summarizeValue(val: unknown): string {
  if (val === undefined || val === null || val === "") return "—";
  if (typeof val === "boolean") return val ? "true" : "false";
  if (typeof val === "string") return val.length > 90 ? `${val.slice(0, 90)}…` : val;
  return String(val);
}

/**
 * Computes a clean flat field-by-field diff between two JSON-like objects.
 */
export function computeObjectDiff(
  before: unknown,
  after: unknown,
  prefix = ""
): DiffEntry[] {
  if (before === after) return [];
  if (
    before === null ||
    after === null ||
    typeof before !== "object" ||
    typeof after !== "object"
  ) {
    return [
      {
        path: prefix || "value",
        before: summarizeValue(before),
        after: summarizeValue(after),
      },
    ];
  }

  const out: DiffEntry[] = [];
  if (Array.isArray(before) && Array.isArray(after)) {
    const maxLen = Math.max(before.length, after.length);
    for (let i = 0; i < maxLen; i++) {
      out.push(...computeObjectDiff(before[i], after[i], `${prefix}[${i}]`));
    }
    return out;
  }

  const bObj = before as Record<string, unknown>;
  const aObj = after as Record<string, unknown>;
  const keys = Array.from(new Set([...Object.keys(bObj), ...Object.keys(aObj)]));
  for (const key of keys) {
    const nextPath = prefix ? `${prefix}.${key}` : key;
    out.push(...computeObjectDiff(bObj[key], aObj[key], nextPath));
  }
  return out;
}

export function downloadJsonFile(filename: string, data: unknown) {
  const blob = new Blob([`${JSON.stringify(data, null, 2)}\n`], {
    type: "application/json;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function readStudioDraft<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function writeStudioDraft(key: string, data: unknown) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearStudioDraft(key: string) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}
