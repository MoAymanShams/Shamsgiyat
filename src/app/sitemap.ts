import type { MetadataRoute } from "next";
import { SHAMS_APPS } from "@/data/apps";
import { STUDIO_NOTES } from "@/data/notes";
import { SITE_URL } from "@/lib/site";

const SITE_LAST_UPDATED = new Date("2026-12-17T00:00:00Z");

function parseReleaseDate(value: string): Date {
  const parsed = new Date(`1 ${value} UTC`);
  return Number.isNaN(parsed.getTime()) ? SITE_LAST_UPDATED : parsed;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: SITE_LAST_UPDATED,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified: SITE_LAST_UPDATED,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/changelog`,
      lastModified: SITE_LAST_UPDATED,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/press`,
      lastModified: SITE_LAST_UPDATED,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/notes`,
      lastModified: SITE_LAST_UPDATED,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/support`,
      lastModified: SITE_LAST_UPDATED,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/verify`,
      lastModified: SITE_LAST_UPDATED,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified: SITE_LAST_UPDATED,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${SITE_URL}/terms`,
      lastModified: SITE_LAST_UPDATED,
      changeFrequency: "yearly",
      priority: 0.4,
    },
  ];

  const appRoutes: MetadataRoute.Sitemap = SHAMS_APPS.map((app) => ({
    url: `${SITE_URL}/apps/${app.id}`,
    lastModified: parseReleaseDate(app.releaseDate),
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  const noteRoutes: MetadataRoute.Sitemap = STUDIO_NOTES.map((note) => ({
    url: `${SITE_URL}/notes/${note.slug}`,
    lastModified: new Date(`${note.publishedAt}T00:00:00Z`),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...appRoutes, ...noteRoutes];
}
