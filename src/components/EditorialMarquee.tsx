"use client";

import { getLocalizedApp, SHAMS_APPS } from "@/data/apps";
import { useLanguage } from "@/components/LanguageProvider";

export function EditorialMarquee() {
  const { lang } = useLanguage();
  const items = SHAMS_APPS.map((app) => {
    const content = getLocalizedApp(app, lang);
    return `${app.index} · ${content.name.toUpperCase()} (${app.version})`;
  });
  const track = [...items, ...items, ...items];

  return (
    <div
      dir="ltr"
      aria-label="Shamsgiyat applications ticker"
      className="relative overflow-hidden border-b border-hairline bg-elevated/55 py-3.5 select-none"
    >
      <div className="marquee-track flex w-max items-center gap-10 whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.2em] text-ink-2">
        {track.map((label, i) => (
          <span key={i} className="inline-flex items-center gap-10">
            <span>{label}</span>
            <span className="h-1.5 w-1.5 rounded-full bg-terracotta" />
          </span>
        ))}
      </div>
    </div>
  );
}
