"use client";

import { useEffect, useRef } from "react";
import { Download, ShieldCheck, X } from "lucide-react";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { useLanguage } from "@/components/LanguageProvider";
import { GeometricMotif } from "@/components/GeometricMotif";
import type { SHAMS_APPS } from "@/data/apps";
import type { StudioAppDoc } from "@/components/studio/StudioAppsEditor";

type ShamsApp = (typeof SHAMS_APPS)[number];

interface StudioAppPreviewModalProps {
  open: boolean;
  app: ShamsApp;
  doc: StudioAppDoc;
  onClose: () => void;
}

export function StudioAppPreviewModal({
  open,
  app,
  doc,
  onClose,
}: StudioAppPreviewModalProps) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const dialogRef = useRef<HTMLDivElement>(null);

  useFocusTrap(dialogRef, open);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const sortedChangelog = [...doc.changelog].sort((a, b) =>
    b.date.localeCompare(a.date)
  );

  return (
    <div
      className="fixed inset-0 z-[105] flex items-center justify-center bg-umber/70 backdrop-blur-sm p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={isAr ? "معاينة كاملة للتطبيق" : "Full App Preview"}
    >
      <div
        ref={dialogRef}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[85vh] flex flex-col rounded-2xl border border-hairline bg-page shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between gap-3 border-b border-hairline bg-card px-5 py-3.5">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-terracotta">
            {isAr ? "معاينة كاملة لصفحة التطبيق" : "Full App Page Preview"}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label={isAr ? "إغلاق" : "Close"}
            className="rounded-full border border-hairline p-1.5 text-ink-3 hover:text-ink transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6">
          {/* Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-hairline pb-6">
            <div className="flex items-start gap-4">
              <span
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-hairline bg-card p-3"
                style={{ color: app.accentColor }}
              >
                <GeometricMotif variant={app.motif} className="h-full w-full" />
              </span>
              <div className="space-y-1.5">
                <h2 className="font-serif text-3xl font-semibold text-ink">
                  {isAr ? app.ar.name : app.name}
                </h2>
                <p className="text-sm text-ink-2">
                  {isAr ? app.ar.tagline : app.tagline}
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1 font-mono text-[11px] text-ink-3">
                  <span dir="ltr" className="text-terracotta font-semibold">
                    {doc.version}
                  </span>
                  <span>·</span>
                  <span dir="ltr">{doc.size}</span>
                  <span>·</span>
                  <span dir="ltr">{doc.releaseDate}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Downloads */}
          <section className="space-y-3">
            <h3 className="font-serif text-lg font-semibold text-ink">
              {isAr ? "التحميلات المتاحة" : "Available Downloads"}
            </h3>
            {doc.downloads.length === 0 ? (
              <p className="rounded-xl border border-hairline bg-card p-4 text-xs text-ink-3">
                {isAr ? "لا توجد حزم تحميل بعد." : "No download packages yet."}
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {doc.downloads.map((dl, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-hairline bg-card p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-ink">
                        {dl.label || dl.platform}
                      </span>
                      <Download className="h-4 w-4 text-terracotta shrink-0" />
                    </div>
                    {dl.filename && (
                      <p dir="ltr" className="truncate font-mono text-[10px] text-ink-3">
                        {dl.filename}
                      </p>
                    )}
                    {dl.sha256.trim() && (
                      <div className="flex items-center gap-1.5 font-mono text-[10px] text-emerald-600">
                        <ShieldCheck className="h-3 w-3 shrink-0" />
                        <span dir="ltr" className="truncate">
                          SHA-256: {dl.sha256.trim().slice(0, 16)}…
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Changelog Timeline */}
          <section className="space-y-3">
            <h3 className="font-serif text-lg font-semibold text-ink">
              {isAr ? "سجل التغييرات الكامل" : "Full Changelog"}
            </h3>
            {sortedChangelog.length === 0 ? (
              <p className="rounded-xl border border-hairline bg-card p-4 text-xs text-ink-3">
                {isAr ? "لا توجد إدخالات بعد." : "No changelog entries yet."}
              </p>
            ) : (
              <div className="space-y-3 border-s-2 border-terracotta/25 ps-4">
                {sortedChangelog.map((entry, idx) => (
                  <article
                    key={idx}
                    className="rounded-2xl border border-hairline bg-card p-4 space-y-1.5"
                  >
                    <div className="flex items-center gap-2 font-mono text-[11px]">
                      <span dir="ltr" className="font-semibold text-terracotta">
                        {entry.version}
                      </span>
                      <span className="text-ink-3">·</span>
                      <span dir="ltr" className="text-ink-3">
                        {entry.date}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-ink-2 whitespace-pre-line">
                      {isAr
                        ? entry.notesAr || entry.notesEn
                        : entry.notesEn || entry.notesAr}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
