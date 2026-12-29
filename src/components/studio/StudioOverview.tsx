"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  FilePlus2,
  Package,
  ShieldCheck,
  Star,
} from "lucide-react";
import { SHAMS_APPS } from "@/data/apps";
import type { StudioNote } from "@/data/notes";
import { GeometricMotif } from "@/components/GeometricMotif";
import { useLanguage } from "@/components/LanguageProvider";
import type { StudioAppDoc } from "@/components/studio/StudioAppsEditor";

const SHA256_RE = /^[a-fA-F0-9]{64}$/;

interface StudioOverviewProps {
  mode: "simple" | "advanced";
  refreshKey: number;
  onSelectApp: (appId: string) => void;
  onSelectNote: (slug: string) => void;
  onNewNote: () => void;
}

export function StudioOverview({
  mode,
  refreshKey,
  onSelectApp,
  onSelectNote,
  onNewNote,
}: StudioOverviewProps) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const ForwardIcon = isAr ? ArrowLeft : ArrowRight;

  const [apps, setApps] = useState<StudioAppDoc[]>([]);
  const [notes, setNotes] = useState<StudioNote[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/studio/apps").then((r) => r.json()),
      fetch("/api/studio/notes").then((r) => r.json()),
    ])
      .then(([appsData, notesData]) => {
        if (!active) return;
        if (Array.isArray(appsData.apps)) setApps(appsData.apps);
        if (Array.isArray(notesData.notes)) setNotes(notesData.notes);
      })
      .catch(() => {
        // Keep empty gracefully
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshKey]);

  if (loading) {
    return (
      <div className="rounded-2xl border border-hairline bg-card p-12 text-center text-sm text-ink-3">
        {isAr ? "جاري تحميل الاستوديو…" : "Loading studio overview…"}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Apps Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 text-terracotta" aria-hidden="true" />
            <h2 className="font-serif text-xl font-semibold text-ink">
              {isAr ? "التطبيقات" : "Applications"}
            </h2>
          </div>
          <span className="font-mono text-[10px] text-ink-3">
            {mode === "simple"
              ? isAr
                ? "معالج إصدار من 3 خطوات"
                : "Guided 3-step release flow"
              : isAr
              ? "تحرير كامل للبيانات والحزم"
              : "Full metadata & package editor"}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SHAMS_APPS.map((app) => {
            const doc = apps.find((d) => d.id === app.id);
            const totalDl = doc?.downloads.length ?? app.downloads.length;
            const hashedDl =
              doc?.downloads.filter((d) => SHA256_RE.test(d.sha256.trim())).length ?? 0;
            const allReady = totalDl > 0 && hashedDl === totalDl;

            return (
              <button
                key={app.id}
                type="button"
                onClick={() => onSelectApp(app.id)}
                className="group flex flex-col justify-between gap-4 rounded-2xl border border-hairline bg-card p-5 text-start transition-all hover:border-terracotta/50 hover:shadow-sm cursor-pointer"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className="flex h-11 w-11 items-center justify-center rounded-xl border border-hairline bg-page p-2"
                      style={{ color: app.accentColor }}
                    >
                      <GeometricMotif variant={app.motif} className="h-full w-full" />
                    </span>
                    <span
                      dir="ltr"
                      className="rounded-full border border-hairline bg-page px-2.5 py-0.5 font-mono text-[10px] font-semibold text-terracotta"
                    >
                      {doc?.version ?? app.version}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-serif text-lg font-semibold text-ink">
                      {isAr ? app.ar.name : app.name}
                    </h3>
                    <p dir="ltr" className="mt-0.5 font-mono text-[10px] text-ink-3">
                      {doc?.size ?? app.size} · {totalDl}{" "}
                      {isAr ? "حزمة" : totalDl === 1 ? "package" : "packages"}
                    </p>
                    {doc?.releaseDate && (
                      <p dir="ltr" className="mt-1 font-mono text-[9px] text-ink-3/80">
                        {isAr ? `آخر إصدار: ${doc.releaseDate}` : `Updated ${doc.releaseDate}`}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-hairline pt-3">
                  <span
                    className={`inline-flex items-center gap-1 font-mono text-[10px] ${
                      allReady ? "text-emerald-600" : "text-ink-3"
                    }`}
                  >
                    <ShieldCheck className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>
                      {allReady
                        ? isAr
                          ? "البصمات مكتملة"
                          : "Verified"
                        : `${hashedDl}/${totalDl} ${isAr ? "بصمات" : "hashed"}`}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-terracotta group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 transition-transform">
                    <span>{isAr ? "تحديث" : "Update"}</span>
                    <ForwardIcon className="h-3 w-3" aria-hidden="true" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Notes Section */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-terracotta" aria-hidden="true" />
            <h2 className="font-serif text-xl font-semibold text-ink">
              {isAr ? "المقالات" : "Studio Notes"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onNewNote}
            className="inline-flex items-center gap-1.5 rounded-full bg-terracotta px-4 py-2 font-mono text-[11px] font-semibold text-[#FAF0DC] hover:opacity-90 transition-opacity cursor-pointer"
          >
            <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isAr ? "مقال جديد" : "New Note"}</span>
          </button>
        </div>

        {notes.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-hairline bg-card p-8 text-center text-sm text-ink-3">
            {isAr ? "لا توجد مقالات بعد. ابدأ بكتابة أول مقال." : "No notes yet. Create your first note."}
          </div>
        ) : (
          <div className="divide-y divide-hairline overflow-hidden rounded-2xl border border-hairline bg-card">
            {notes.map((note) => (
              <button
                key={note.slug}
                type="button"
                onClick={() => onSelectNote(note.slug)}
                className="group flex w-full items-center justify-between gap-4 px-5 py-4 text-start hover:bg-page/70 transition-colors cursor-pointer"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span dir="ltr" className="font-mono text-[10px] text-ink-3">
                      {note.index}
                    </span>
                    <span className="truncate font-serif text-base font-semibold text-ink">
                      {isAr ? note.ar.title : note.en.title}
                    </span>
                    {note.featured && (
                      <Star className="h-3 w-3 shrink-0 text-terracotta fill-terracotta" />
                    )}
                  </div>
                  <p className="truncate text-xs text-ink-3">
                    {isAr ? note.ar.excerpt : note.en.excerpt}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] ${
                      note.draft
                        ? "border-hairline bg-page text-ink-3"
                        : "border-emerald-600/30 bg-emerald-600/10 text-emerald-600"
                    }`}
                  >
                    {note.draft
                      ? isAr
                        ? "مسودة"
                        : "Draft"
                      : isAr
                      ? "منشور"
                      : "Published"}
                  </span>
                  <ForwardIcon
                    className="h-4 w-4 text-ink-3 group-hover:text-terracotta transition-colors"
                    aria-hidden="true"
                  />
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
