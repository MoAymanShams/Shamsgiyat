import fs from "node:fs";
import path from "node:path";
import { SHAMS_APPS, type Platform } from "@/data/apps";

const APPS_DIR = path.resolve(process.cwd(), "content", "apps");
const VALID_APP_IDS = new Set(SHAMS_APPS.map((a) => a.id));
const ALLOWED_PLATFORMS = new Set<Platform>([
  "Android",
  "Windows",
  "macOS",
  "Linux",
  "Web",
  "CLI",
]);
const SHA256_RE = /^[a-fA-F0-9]{64}$/;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isSafeDownloadUrl(url: string): boolean {
  const trimmed = url.trim();
  if (trimmed.startsWith("#") || (trimmed.startsWith("/") && !trimmed.startsWith("//"))) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export async function GET() {
  if (!fs.existsSync(APPS_DIR)) {
    return Response.json({ apps: [] });
  }

  const apps = SHAMS_APPS.map((base) => {
    const filePath = path.resolve(APPS_DIR, `${base.id}.json`);
    if (fs.existsSync(filePath) && filePath.startsWith(`${APPS_DIR}${path.sep}`)) {
      try {
        return JSON.parse(fs.readFileSync(filePath, "utf8"));
      } catch {
        // Fall through to base snapshot
      }
    }
    return {
      id: base.id,
      version: base.version,
      releaseDate: "2026-12-01",
      size: base.size,
      downloads: base.downloads.map((dl) => ({ ...dl, sha256: "" })),
      changelog: base.changelog.map((c, idx) => ({
        version: c.version,
        date: "2026-12-01",
        notesAr: base.ar.changelog[idx]?.notes ?? c.notes,
        notesEn: c.notes,
      })),
    };
  });

  return Response.json({ apps });
}

export async function PUT(request: Request) {
  if (process.env.NODE_ENV === "production") {
    return Response.json(
      { error: "Local filesystem editing is disabled in production." },
      { status: 503 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const id = typeof body.id === "string" ? body.id.trim() : "";
  if (!VALID_APP_IDS.has(id)) {
    return Response.json({ error: "Unknown app ID." }, { status: 400 });
  }

  const version = typeof body.version === "string" ? body.version.trim() : "";
  const releaseDate =
    typeof body.releaseDate === "string" ? body.releaseDate.trim() : "";
  const size = typeof body.size === "string" ? body.size.trim() : "";

  if (!version || !size || !ISO_DATE_RE.test(releaseDate)) {
    return Response.json(
      { error: "version, size, and YYYY-MM-DD releaseDate are required." },
      { status: 400 }
    );
  }

  const rawDownloads = Array.isArray(body.downloads) ? body.downloads : [];
  const downloads = [];
  for (const item of rawDownloads) {
    if (!item || typeof item !== "object") continue;
    const dl = item as Record<string, unknown>;
    const platform = dl.platform as Platform;
    const label = typeof dl.label === "string" ? dl.label.trim() : "";
    const filename = typeof dl.filename === "string" ? dl.filename.trim() : "";
    const url = typeof dl.url === "string" ? dl.url.trim() : "";
    const sha256 =
      typeof dl.sha256 === "string" ? dl.sha256.trim().toLowerCase() : "";

    if (!ALLOWED_PLATFORMS.has(platform) || !label || !filename || !url) {
      return Response.json(
        { error: "Each download requires platform, label, filename, and url." },
        { status: 400 }
      );
    }
    if (!isSafeDownloadUrl(url)) {
      return Response.json(
        { error: `Unsafe download URL rejected for ${filename}.` },
        { status: 400 }
      );
    }
    if (sha256 && !SHA256_RE.test(sha256)) {
      return Response.json(
        { error: `SHA-256 for ${filename} must be 64 hex characters.` },
        { status: 400 }
      );
    }
    downloads.push({ platform, label, filename, url, sha256 });
  }

  const rawChangelog = Array.isArray(body.changelog) ? body.changelog : [];
  const changelog = rawChangelog
    .filter((entry): entry is Record<string, unknown> => !!entry && typeof entry === "object")
    .map((entry) => ({
      version: typeof entry.version === "string" ? entry.version.trim() : "",
      date: typeof entry.date === "string" ? entry.date.trim() : "",
      notesAr: typeof entry.notesAr === "string" ? entry.notesAr.trim() : "",
      notesEn: typeof entry.notesEn === "string" ? entry.notesEn.trim() : "",
    }))
    .filter((e) => e.version && ISO_DATE_RE.test(e.date) && (e.notesAr || e.notesEn));

  fs.mkdirSync(APPS_DIR, { recursive: true });
  const targetPath = path.resolve(APPS_DIR, `${id}.json`);
  if (!targetPath.startsWith(`${APPS_DIR}${path.sep}`)) {
    return Response.json({ error: "Invalid file path." }, { status: 400 });
  }

  const payload = { id, version, releaseDate, size, downloads, changelog };
  fs.writeFileSync(targetPath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");

  return Response.json({ ok: true, app: payload });
}
