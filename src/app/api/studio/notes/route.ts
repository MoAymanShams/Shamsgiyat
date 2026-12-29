import fs from "node:fs";
import path from "node:path";

const NOTES_DIR = path.resolve(process.cwd(), "content", "notes");
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const ALLOWED_CATEGORIES = new Set(["privacy", "design", "engineering"]);

export async function GET() {
  if (!fs.existsSync(NOTES_DIR)) {
    return Response.json({ notes: [] });
  }

  const files = fs.readdirSync(NOTES_DIR).filter((f) => f.endsWith(".json"));
  const notes = [];
  for (const file of files) {
    const fullPath = path.resolve(NOTES_DIR, file);
    if (!fullPath.startsWith(`${NOTES_DIR}${path.sep}`)) continue;
    try {
      const parsed = JSON.parse(fs.readFileSync(fullPath, "utf8"));
      if (parsed && typeof parsed === "object") {
        notes.push({
          ...parsed,
          slug:
            typeof parsed.slug === "string" && parsed.slug.trim()
              ? parsed.slug.trim()
              : file.replace(/\.json$/i, ""),
        });
      }
    } catch {
      // Skip malformed file
    }
  }

  notes.sort((a, b) =>
    String(a.index ?? "99").localeCompare(String(b.index ?? "99"), "en", {
      numeric: true,
    })
  );

  return Response.json({ notes });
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

  const slug = typeof body.slug === "string" ? body.slug.trim().toLowerCase() : "";
  if (!SLUG_RE.test(slug)) {
    return Response.json(
      { error: "Slug must contain lowercase letters, numbers, and hyphens only." },
      { status: 400 }
    );
  }

  const category =
    typeof body.category === "string" && ALLOWED_CATEGORIES.has(body.category)
      ? body.category
      : "engineering";
  const index = typeof body.index === "string" && body.index.trim() ? body.index.trim() : "04";
  const publishedAt =
    typeof body.publishedAt === "string" && ISO_DATE_RE.test(body.publishedAt.trim())
      ? body.publishedAt.trim()
      : new Date().toISOString().slice(0, 10);

  fs.mkdirSync(NOTES_DIR, { recursive: true });
  const targetPath = path.resolve(NOTES_DIR, `${slug}.json`);
  if (!targetPath.startsWith(`${NOTES_DIR}${path.sep}`)) {
    return Response.json({ error: "Invalid file path." }, { status: 400 });
  }

  const payload = {
    slug,
    index,
    category,
    publishedAt,
    draft: Boolean(body.draft),
    featured: Boolean(body.featured),
    ar: body.ar,
    en: body.en,
  };

  fs.writeFileSync(targetPath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  return Response.json({ ok: true, note: payload });
}

export async function DELETE(request: Request) {
  if (process.env.NODE_ENV === "production") {
    return Response.json(
      { error: "Local filesystem editing is disabled in production." },
      { status: 503 }
    );
  }

  const url = new URL(request.url);
  const slug = (url.searchParams.get("slug") ?? "").trim().toLowerCase();
  if (!SLUG_RE.test(slug)) {
    return Response.json({ error: "Invalid slug." }, { status: 400 });
  }

  const targetPath = path.resolve(NOTES_DIR, `${slug}.json`);
  if (!targetPath.startsWith(`${NOTES_DIR}${path.sep}`)) {
    return Response.json({ error: "Invalid file path." }, { status: 400 });
  }

  if (fs.existsSync(targetPath)) {
    fs.unlinkSync(targetPath);
  }
  return Response.json({ ok: true });
}
