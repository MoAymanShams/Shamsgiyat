"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import type { AppRelease } from "@/data/apps";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useStudioTheme } from "@/components/ThemeProvider";
import { AppThemeScope } from "@/components/apps/shared/AppThemeScope";
import { LiveStudioBar } from "@/components/apps/shared/LiveStudioBar";

const AppSectionRenderer = dynamic(() =>
  import("@/components/apps/_legacy-template/AppSectionRegistry").then(
    (m) => m.AppSectionRenderer
  )
);

const ShamsRadioExperience = dynamic(() =>
  import("@/components/apps/shams-radio/ShamsRadioExperience").then(
    (m) => m.ShamsRadioExperience
  )
);

export function AppPageClient({ app }: { app: AppRelease }) {
  const [identity, setIdentity] = useState(app.identity);
  const { theme } = useStudioTheme();

  const activePalette =
    theme === "daylight"
      ? (identity.daylightPalette ?? identity.palette)
      : (identity.duskPalette ?? identity.palette);

  const effectiveIdentity = {
    ...identity,
    palette: activePalette,
  };

  return (
    <AppThemeScope identity={effectiveIdentity} appId={app.id}>
      <Navbar />
      <main id="main-content" className="relative z-10 flex-1 pt-28 pb-24">
        {app.id === "shams-radio" ? (
          <ShamsRadioExperience app={app} />
        ) : (
          <AppSectionRenderer app={app} identity={effectiveIdentity} />
        )}
      </main>
      {app.id !== "shams-radio" && (
        <LiveStudioBar identity={effectiveIdentity} onChange={setIdentity} />
      )}
      <Footer />
    </AppThemeScope>
  );
}
