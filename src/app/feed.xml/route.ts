import { getAllApps } from "@/lib/apps-loader";
import { getAllNotes } from "@/lib/notes-loader";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function toRfc822(dateLabel: string): string {
  const parsed = new Date(`1 ${dateLabel} UTC`);
  return Number.isNaN(parsed.getTime())
    ? new Date("2026-12-01T00:00:00Z").toUTCString()
    : parsed.toUTCString();
}

export function GET() {
  const releaseEntries = getAllApps().flatMap((app) =>
    app.changelog.map((entry) => ({
      title: `${app.name} ${entry.version} — ${entry.date}`,
      link: `${SITE_URL}/apps/${app.id}`,
      guid: `${SITE_URL}/apps/${app.id}#${entry.version}`,
      description: entry.notes,
      pubDate: new Date(`1 ${entry.date} UTC`),
      dateStr: toRfc822(entry.date),
    }))
  );

  const noteEntries = getAllNotes().map((note) => {
    const pubDate = new Date(`${note.publishedAt}T00:00:00Z`);
    return {
      title: `${note.ar.title} — ${note.en.title}`,
      link: `${SITE_URL}/notes/${note.slug}`,
      guid: `${SITE_URL}/notes/${note.slug}`,
      description: note.ar.excerpt,
      pubDate,
      dateStr: pubDate.toUTCString(),
    };
  });

  const items = [...releaseEntries, ...noteEntries]
    .sort((a, b) => {
      const ta = Number.isNaN(a.pubDate.getTime()) ? 0 : a.pubDate.getTime();
      const tb = Number.isNaN(b.pubDate.getTime()) ? 0 : b.pubDate.getTime();
      return tb - ta;
    })
    .map(
      (item) => `    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${escapeXml(item.link)}</link>
      <guid isPermaLink="false">${escapeXml(item.guid)}</guid>
      <pubDate>${item.dateStr}</pubDate>
      <description>${escapeXml(item.description)}</description>
    </item>`
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE_NAME)} — Releases</title>
    <link>${escapeXml(SITE_URL)}</link>
    <description>${escapeXml(SITE_DESCRIPTION)}</description>
    <language>en</language>
    <atom:link href="${escapeXml(`${SITE_URL}/feed.xml`)}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
