import { SHAMS_APPS } from "@/data/apps";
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
  const items = SHAMS_APPS.flatMap((app) =>
    app.changelog.map((entry) => ({
      app,
      entry,
      pubDate: new Date(`1 ${entry.date} UTC`),
    }))
  )
    .sort((a, b) => {
      const ta = Number.isNaN(a.pubDate.getTime()) ? 0 : a.pubDate.getTime();
      const tb = Number.isNaN(b.pubDate.getTime()) ? 0 : b.pubDate.getTime();
      return tb - ta;
    })
    .map(({ app, entry }) => {
      const title = `${app.name} ${entry.version} — ${entry.date}`;
      const link = `${SITE_URL}/apps/${app.id}`;
      const guid = `${SITE_URL}/apps/${app.id}#${entry.version}`;
      const description = entry.notes;

      return `    <item>
      <title>${escapeXml(title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="false">${escapeXml(guid)}</guid>
      <pubDate>${toRfc822(entry.date)}</pubDate>
      <description>${escapeXml(description)}</description>
    </item>`;
    })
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
