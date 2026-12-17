"use client";

import { useEffect } from "react";
import type { AppFontChoice, AppIdentityConfig } from "@/data/apps";
import { AmbientSolarBackdrop } from "@/components/app-identity/AmbientSolarBackdrop";

const FONT_VAR_MAP: Record<AppFontChoice, string> = {
  serif: "var(--font-serif)",
  sans: "var(--font-sans)",
  grotesk: "var(--font-grotesk)",
  "display-bold": "var(--font-display-bold)",
  mono: "var(--font-mono)",
  "thmanyah-display": "var(--font-thmanyah-display)",
  "thmanyah-sans": "var(--font-thmanyah-sans)",
  "thmanyah-text": "var(--font-thmanyah-text)",
};

export function AppThemeScope({
  identity,
  appId,
  children,
}: {
  identity: AppIdentityConfig;
  appId?: string;
  children: React.ReactNode;
}) {
  const { palette, typography } = identity;

  // Sync root scrollbar & color-scheme to the active app's palette
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--app-bg", palette.bg);
    root.style.setProperty("--app-accent", palette.accent);
    root.style.setProperty("--app-border", palette.border);
    root.style.colorScheme = palette.isDark ? "dark" : "light";

    return () => {
      root.style.removeProperty("--app-bg");
      root.style.removeProperty("--app-accent");
      root.style.removeProperty("--app-border");
      root.style.colorScheme = "";
    };
  }, [palette.bg, palette.accent, palette.border, palette.isDark]);

  return (
    <div
      id="app-theme-root"
      style={
        {
          "--app-bg": palette.bg,
          "--app-surface": palette.surface,
          "--app-glass": `color-mix(in srgb, ${palette.surface} 78%, transparent)`,
          "--app-ink": palette.ink,
          "--app-muted": palette.muted,
          "--app-accent": palette.accent,
          "--app-gold": palette.isDark ? palette.accent : "#B37D1E",
          "--app-border": palette.border,
          "--app-font-display": FONT_VAR_MAP[typography.displayFont],
          "--app-font-body": FONT_VAR_MAP[typography.bodyFont],
          // Override editorial cursor, navbar & selection inside app page
          "--terracotta": palette.accent,
          "--ink-primary": palette.ink,
          "--ink-secondary": palette.muted,
          "--surface-nav": palette.isDark
            ? "rgba(18, 13, 11, 0.85)"
            : `${palette.bg}E0`,
          "--surface-page": palette.bg,
          "--surface-elevated": palette.surface,
          "--border-hairline": palette.border,
          backgroundColor: "var(--app-bg)",
          color: "var(--app-ink)",
          fontFamily: "var(--app-font-body)",
        } as React.CSSProperties
      }
      className="relative min-h-screen flex flex-col transition-colors duration-500"
    >
      <AmbientSolarBackdrop isDark={palette.isDark} appId={appId} />
      {children}
    </div>
  );
}
