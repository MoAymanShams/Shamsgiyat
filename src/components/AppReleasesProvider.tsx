"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { SHAMS_APPS, type AppRelease } from "@/data/apps";
import {
  mergeAppRelease,
  type AppReleaseOverride,
} from "@/lib/app-release-merge";

interface AppReleasesContextValue {
  apps: AppRelease[];
  officialHashes: Record<string, string>;
}

const AppReleasesContext = createContext<AppReleasesContextValue>({
  apps: SHAMS_APPS,
  officialHashes: {},
});

/**
 * Lightweight client context hydrated by `[lang]/layout.tsx` with only the
 * Keystatic-managed release overrides (`version`, `releaseDate`, `size`,
 * `downloads`, `changelog`, `officialHashes`).
 */
export function AppReleasesProvider({
  overrides,
  officialHashes,
  children,
}: {
  overrides: Record<string, AppReleaseOverride>;
  officialHashes: Record<string, string>;
  children: ReactNode;
}) {
  const value = useMemo<AppReleasesContextValue>(
    () => ({
      apps: SHAMS_APPS.map((base) => mergeAppRelease(base, overrides[base.id])),
      officialHashes,
    }),
    [overrides, officialHashes]
  );

  return (
    <AppReleasesContext.Provider value={value}>
      {children}
    </AppReleasesContext.Provider>
  );
}

export function useApps(): AppRelease[] {
  return useContext(AppReleasesContext).apps;
}

export function useOfficialHashes(): Record<string, string> {
  return useContext(AppReleasesContext).officialHashes;
}
