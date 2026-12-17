"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { EditorialPageShell } from "@/components/EditorialPageShell";
import { useLanguage } from "@/components/LanguageProvider";
import { getLocalizedApp, SHAMS_APPS } from "@/data/apps";

export default function ChangelogPage() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const [filterId, setFilterId] = useState<string>("all");

  const entries = SHAMS_APPS.flatMap((app) => {
    const content = getLocalizedApp(app, lang);
    return content.changelog.map((c) => ({
      appId: app.id,
      appName: content.name,
      platforms: app.platforms,
      ...c,
    }));
  }).filter((item) => filterId === "all" || item.appId === filterId);

  return (
    <EditorialPageShell
      index="07"
      eyebrow={isAr ? "سجل التحديثات" : "Release Log"}
      title={isAr ? "سجل الإصدارات الموحد" : "Unified Changelog"}
      subtitle={
        isAr
          ? "متابعة زمنية لجميع التحديثات والميزات الجديدة في تطبيقات الشمس للبرمجيات."
          : "A chronological record of updates, refinements, and new capabilities across all Shamsgiyat apps."
      }
    >
      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2 mb-8">
        <button
          type="button"
          onClick={() => setFilterId("all")}
          className={`rounded-full px-4 py-2 font-mono text-xs uppercase cursor-pointer transition-colors ${
            filterId === "all"
              ? "bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)]"
              : "border border-hairline bg-card text-ink-2 hover:border-terracotta"
          }`}
        >
          {isAr ? "كل التطبيقات" : "All Apps"}
        </button>
        {SHAMS_APPS.map((app) => {
          const content = getLocalizedApp(app, lang);
          const active = filterId === app.id;
          return (
            <button
              key={app.id}
              type="button"
              onClick={() => setFilterId(app.id)}
              className={`rounded-full px-4 py-2 font-mono text-xs cursor-pointer transition-colors ${
                active
                  ? "bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)]"
                  : "border border-hairline bg-card text-ink-2 hover:border-terracotta"
              }`}
            >
              {content.name}
            </button>
          );
        })}
      </div>

      {/* Timeline List */}
      <div className="relative border-s border-hairline ps-6 space-y-5">
        {entries.map((entry, idx) => (
          <article
            key={`${entry.appId}-${entry.version}-${idx}`}
            className="relative rounded-2xl border border-hairline bg-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <span className="absolute -start-[31px] top-7 h-3 w-3 rounded-full border-2 border-page bg-terracotta" />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs">
                <span className="font-bold text-terracotta">
                  {entry.version}
                </span>
                <span className="text-ink-3">·</span>
                <span className="text-ink-3">{entry.date}</span>
                <span className="text-ink-3">·</span>
                <span className="rounded-full border border-hairline bg-page px-2.5 py-0.5 text-[11px] text-ink-2">
                  {entry.appName}
                </span>
                <span className="text-[10px] text-ink-3">
                  ({entry.platforms.join(" · ")})
                </span>
              </div>
              <p className="text-sm sm:text-base text-ink">{entry.notes}</p>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <Link
                href="/verify"
                className="inline-flex items-center gap-1 font-mono text-[11px] text-ink-3 hover:text-terracotta transition-colors"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>SHA-256</span>
              </Link>
              <Link
                href={`/apps/${entry.appId}`}
                className="inline-flex items-center gap-1.5 font-mono text-xs text-terracotta hover:underline"
              >
                <span>{isAr ? "صفحة التطبيق" : "App Page"}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </EditorialPageShell>
  );
}
