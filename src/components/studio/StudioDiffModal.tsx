"use client";

import { useEffect, useRef } from "react";
import { ArrowRight, GitCompare, X } from "lucide-react";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { useLanguage } from "@/components/LanguageProvider";
import type { DiffEntry } from "@/components/studio/studio-utils";

interface StudioDiffModalProps {
  open: boolean;
  title: string;
  entries: DiffEntry[];
  onClose: () => void;
}

export function StudioDiffModal({
  open,
  title,
  entries,
  onClose,
}: StudioDiffModalProps) {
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

  return (
    <div
      className="fixed inset-0 z-[105] flex items-center justify-center bg-umber/70 backdrop-blur-sm p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={isAr ? "معاينة التغييرات" : "Review Changes"}
    >
      <div
        ref={dialogRef}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[80vh] flex flex-col rounded-2xl border border-hairline bg-page/98 shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between gap-3 border-b border-hairline px-5 py-4">
          <div className="flex items-center gap-2">
            <GitCompare className="h-4 w-4 text-terracotta" aria-hidden="true" />
            <div>
              <h2 className="font-serif text-lg font-semibold text-ink">
                {isAr ? "مراجعة التغييرات قبل الحفظ" : "Review Changes"}
              </h2>
              <p dir="ltr" className="font-mono text-[10px] text-ink-3">
                {title} · {entries.length} {isAr ? "حقل" : "field(s)"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isAr ? "إغلاق" : "Close"}
            className="rounded-full border border-hairline p-1.5 text-ink-3 hover:text-ink cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-2.5">
          {entries.length === 0 ? (
            <p className="py-8 text-center text-sm text-ink-3">
              {isAr ? "لا توجد تغييرات بعد." : "No unsaved differences yet."}
            </p>
          ) : (
            entries.map((entry, idx) => (
              <div
                key={`${entry.path}-${idx}`}
                className="rounded-xl border border-hairline bg-card p-3 space-y-1.5"
              >
                <p dir="ltr" className="font-mono text-[10px] font-semibold text-terracotta">
                  {entry.path}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-2 text-xs">
                  <div className="rounded-lg bg-[#B83227]/8 border border-[#B83227]/20 px-2.5 py-1.5 text-ink-2 break-words">
                    {entry.before}
                  </div>
                  <ArrowRight
                    className="hidden sm:block h-3.5 w-3.5 text-ink-3 shrink-0 rtl:rotate-180"
                    aria-hidden="true"
                  />
                  <div className="rounded-lg bg-emerald-500/10 border border-emerald-600/25 px-2.5 py-1.5 text-ink break-words">
                    {entry.after}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
