import type { MetadataRoute } from "next";
import { getAllApps } from "@/lib/apps-loader";
import { getAllNotes } from "@/lib/notes-loader";
import { DEFAULT_LOCALE, LOCALES } from "@/lib/i18n-routing";
import { SITE_URL } from "@/lib/site";

const SITE_LAST_UPDATED = new Date("2026-12-17T00:00:00Z");

function parseReleaseDate(value: string): Date {
  const parsed = new Date(`1 ${value} UTC`);
  return Number.isNaN(parsed.getTime()) ? SITE_LAST_UPDATED : parsed;
}

function localizedEntries(
  path: string,
  lastModified: Date,
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"],
  priority: number
): MetadataRoute.Sitemap {
  const suffix = path === "/" ? "" : path;
  const languages = {
    en: `${SITE_URL}/en${suffix}`,
    ar: `${SITE_URL}/ar${suffix}`,
    "x-default": `${SITE_URL}/${DEFAULT_LOCALE}${suffix}`,
  };

  return LOCALES.map((lang) => ({
    url: `${SITE_URL}/${lang}${suffix}`,
    lastModified,
    changeFrequency,
    priority,
    alternates: { languages },
  }));
}

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages: Array<[string, MetadataRoute.Sitemap[number]["changeFrequency"], number]> = [
    ["/", "weekly", 1],
    ["/about", "monthly", 0.8],
    ["/changelog", "weekly", 0.8],
    ["/press", "monthly", 0.7],
    ["/notes", "monthly", 0.8],
    ["/support", "monthly", 0.7],
    ["/verify", "monthly", 0.7],
    ["/security", "monthly", 0.6],
    ["/contribute", "monthly", 0.6],
    ["/credits", "yearly", 0.4],
    ["/privacy", "yearly", 0.4],
    ["/terms", "yearly", 0.4],
  ];

  const staticRoutes = staticPages.flatMap(([path, freq, prio]) =>
    localizedEntries(path, SITE_LAST_UPDATED, freq, prio)
  );

  const appRoutes = getAllApps().flatMap((app) =>
    localizedEntries(
      `/apps/${app.id}`,
      parseReleaseDate(app.releaseDate),
      "weekly",
      0.9
    )
  );

  const noteRoutes = getAllNotes().flatMap((note) =>
    localizedEntries(
      `/notes/${note.slug}`,
      new Date(`${note.publishedAt}T00:00:00Z`),
      "monthly",
      0.8
    )
  );

  return [...staticRoutes, ...appRoutes, ...noteRoutes];
}
