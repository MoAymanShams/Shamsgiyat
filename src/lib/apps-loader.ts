import fs from "node:fs";
import path from "node:path";
import { SHAMS_APPS, type AppRelease, type Platform } from "@/data/apps";
import {
  mergeAppRelease,
  type AppReleaseOverride,
} from "@/lib/app-release-merge";

export type { AppReleaseOverride };

const APPS_DIR = path.resolve(process.cwd(), "content", "apps");
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const SHA256_RE = /^[a-f0-9]{64}$/;

const ALLOWED_PLATFORMS = new Set<Platform>([
  "Android",
  "Windows",
  "macOS",
  "Linux",
  "Web",
  "CLI",
]);

interface RawAppDownload {
  platform?: unknown;
  label?: unknown;
  filename?: unknown;
  url?: unknown;
  sha256?: unknown;
}

interface RawAppChangelog {
  version?: unknown;
  date?: unknown;
  notesAr?: unknown;
  notesEn?: unknown;
}

interface RawAppReleaseJson {
  id?: unknown;
  version?: unknown;
  releaseDate?: unknown;
  size?: unknown;
  downloads?: unknown;
  changelog?: unknown;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function nonEmptyString(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0
    ? value.trim()
    : null;
}

/**
 * Prevents `javascript:`, `data:`, `vbscript:`, and other unsafe URI schemes
 * from ever reaching `<a href>` when editing download URLs in Keystatic.
 */
function sanitizeDownloadUrl(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("#") || (trimmed.startsWith("/") && !trimmed.startsWith("//"))) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
  } catch {
    // Reject malformed URLs below
  }
  return "#";
}

function formatReleaseDate(value: string, locale: "en" | "ar"): string {
  const trimmed = value.trim();
  if (!ISO_DATE_RE.test(trimmed)) return trimmed;
  const date = new Date(`${trimmed}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return trimmed;
  try {
    return new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-US", {
      month: locale === "ar" ? "long" : "short",
      year: "numeric",
      timeZone: "UTC",
    }).format(date);
  } catch {
    return trimmed;
  }
}

function sortKeyForDate(rawDate: string): number {
  const trimmed = rawDate.trim();
  const parsed = ISO_DATE_RE.test(trimmed)
    ? Date.parse(`${trimmed}T00:00:00Z`)
    : Date.parse(`1 ${trimmed} UTC`);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function readAppJsonMap(): Map<string, RawAppReleaseJson> {
  const map = new Map<string, RawAppReleaseJson>();
  if (!fs.existsSync(APPS_DIR)) return map;

  const files = fs
    .readdirSync(APPS_DIR)
    .filter((file) => file.endsWith(".json"));

  for (const file of files) {
    const fullPath = path.resolve(APPS_DIR, file);
    if (!fullPath.startsWith(`${APPS_DIR}${path.sep}`)) continue;

    try {
      const rawText = fs.readFileSync(fullPath, "utf8");
      const parsed: unknown = JSON.parse(rawText);
      if (!isPlainObject(parsed)) continue;

      const fallbackId = file.replace(/\.json$/i, "");
      const resolvedId = nonEmptyString(parsed.id) ?? fallbackId;
      map.set(resolvedId, parsed as RawAppReleaseJson);
    } catch {
      // Ignore malformed JSON files and fall back safely to src/data/apps.ts
    }
  }

  return map;
}

function buildOverride(
  base: AppRelease,
  raw?: RawAppReleaseJson
): AppReleaseOverride | undefined {
  if (!raw) return undefined;

  const version = nonEmptyString(raw.version) ?? base.version;
  const rawReleaseDate = nonEmptyString(raw.releaseDate) ?? base.releaseDate;
  const releaseDate = formatReleaseDate(rawReleaseDate, "en");
  const size = nonEmptyString(raw.size) ?? base.size;

  const validDownloads = Array.isArray(raw.downloads)
    ? (raw.downloads as RawAppDownload[])
        .map((dl) => {
          const platform = dl.platform as Platform;
          const label = nonEmptyString(dl.label);
          const filename = nonEmptyString(dl.filename);
          const url = nonEmptyString(dl.url);
          if (!ALLOWED_PLATFORMS.has(platform) || !label || !filename || !url) {
            return null;
          }
          return {
            platform,
            label,
            filename,
            url: sanitizeDownloadUrl(url),
          };
        })
        .filter((dl): dl is NonNullable<typeof dl> => dl !== null)
    : [];

  const downloads = validDownloads.length > 0 ? validDownloads : base.downloads;

  const validChangelog = Array.isArray(raw.changelog)
    ? (raw.changelog as RawAppChangelog[])
        .map((entry) => {
          const entryVersion = nonEmptyString(entry.version);
          const entryDate = nonEmptyString(entry.date);
          const notesAr = nonEmptyString(entry.notesAr);
          const notesEn = nonEmptyString(entry.notesEn);
          if (!entryVersion || !entryDate || (!notesAr && !notesEn)) {
            return null;
          }
          return {
            version: entryVersion,
            rawDate: entryDate,
            notesAr: notesAr ?? notesEn ?? "",
            notesEn: notesEn ?? notesAr ?? "",
          };
        })
        .filter((entry): entry is NonNullable<typeof entry> => entry !== null)
        .sort((a, b) => sortKeyForDate(b.rawDate) - sortKeyForDate(a.rawDate))
    : [];

  const changelogEn =
    validChangelog.length > 0
      ? validChangelog.map((entry) => ({
          version: entry.version,
          date: formatReleaseDate(entry.rawDate, "en"),
          notes: entry.notesEn,
        }))
      : base.changelog;

  const changelogAr =
    validChangelog.length > 0
      ? validChangelog.map((entry) => ({
          version: entry.version,
          date: formatReleaseDate(entry.rawDate, "ar"),
          notes: entry.notesAr,
        }))
      : base.ar.changelog;

  return {
    version,
    releaseDate,
    size,
    downloads,
    changelogEn,
    changelogAr,
  };
}

/**
 * Reads `content/apps/*.json` once and returns both lightweight client
 * overrides and strictly validated SHA-256 checksums (zero duplicate disk I/O).
 */
export function getAppsPayload(): {
  overrides: Record<string, AppReleaseOverride>;
  officialHashes: Record<string, string>;
} {
  const jsonMap = readAppJsonMap();
  const overrides: Record<string, AppReleaseOverride> = {};
  const officialHashes: Record<string, string> = {};

  for (const base of SHAMS_APPS) {
    const raw = jsonMap.get(base.id);
    const override = buildOverride(base, raw);
    if (override) {
      overrides[base.id] = override;
    }
    if (raw && Array.isArray(raw.downloads)) {
      for (const dl of raw.downloads as RawAppDownload[]) {
        const filename = nonEmptyString(dl.filename);
        const hash = nonEmptyString(dl.sha256)?.toLowerCase();
        if (filename && hash && SHA256_RE.test(hash)) {
          officialHashes[filename] = hash;
        }
      }
    }
  }

  return { overrides, officialHashes };
}

/**
 * Lightweight release-only override map (~1 KB) passed from `[lang]/layout.tsx`
 * to client components via `AppReleasesProvider`.
 */
export function getAppReleaseOverrides(): Record<string, AppReleaseOverride> {
  return getAppsPayload().overrides;
}

/**
 * Merges Keystatic-managed `content/apps/*.json` release fields over the static
 * identity catalog in `src/data/apps.ts`. Server-only helper.
 */
export function getAllApps(): AppRelease[] {
  const overrides = getAppReleaseOverrides();
  return SHAMS_APPS.map((base) => mergeAppRelease(base, overrides[base.id]));
}

export function getAppById(id: string): AppRelease | undefined {
  return getAllApps().find((app) => app.id === id);
}

/**
 * Collects all strictly valid 64-char hex `filename -> sha256` entries from
 * `content/apps/*.json`. Replaces the hardcoded `OFFICIAL_HASHES` table in `/verify`.
 */
export function getOfficialHashes(): Record<string, string> {
  return getAppsPayload().officialHashes;
}
