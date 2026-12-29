import type { AppRelease, Platform } from "@/data/apps";

export interface AppReleaseOverride {
  version: string;
  releaseDate: string;
  size: string;
  downloads: {
    platform: Platform;
    label: string;
    filename: string;
    url: string;
  }[];
  changelogEn: { version: string; date: string; notes: string }[];
  changelogAr: { version: string; date: string; notes: string }[];
}

/**
 * Pure, client-safe merger shared by both server (`apps-loader.ts`)
 * and client (`AppReleasesProvider.tsx`) to eliminate duplicate merge logic.
 */
export function mergeAppRelease(
  base: AppRelease,
  override?: AppReleaseOverride
): AppRelease {
  if (!override) return base;

  return {
    ...base,
    version: override.version,
    releaseDate: override.releaseDate,
    size: override.size,
    downloads: override.downloads,
    changelog: override.changelogEn,
    ar: {
      ...base.ar,
      changelog: override.changelogAr,
    },
  };
}
