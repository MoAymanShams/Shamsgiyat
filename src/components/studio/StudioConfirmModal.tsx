"use client";

import { useEffect, useRef } from "react";
import { AlertTriangle, X } from "lucide-react";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { useLanguage } from "@/components/LanguageProvider";

interface StudioConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function StudioConfirmModal({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel,
  danger = false,
  onConfirm,
  onCancel,
}: StudioConfirmModalProps) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const dialogRef = useRef<HTMLDivElement>(null);

  useFocusTrap(dialogRef, open);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-umber/70 backdrop-blur-sm p-4"
      onClick={onCancel}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="studio-confirm-title"
      aria-describedby="studio-confirm-desc"
    >
      <div
        ref={dialogRef}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-hairline bg-page shadow-2xl overflow-hidden"
      >
        <div className="flex items-start justify-between gap-3 border-b border-hairline px-5 py-4">
          <div className="flex items-start gap-3">
            <span
              className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-hairline bg-card ${
                danger ? "text-[#B83227]" : "text-terracotta"
              }`}
            >
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="space-y-1">
              <h2
                id="studio-confirm-title"
                className="font-serif text-lg font-semibold text-ink"
              >
                {title}
              </h2>
              <p
                id="studio-confirm-desc"
                className="text-xs leading-relaxed text-ink-2"
              >
                {description}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label={isAr ? "إغلاق" : "Close"}
            className="rounded-full border border-hairline p-1.5 text-ink-3 hover:text-ink transition-colors cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center justify-end gap-2 bg-card/60 px-5 py-3.5">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full border border-hairline bg-page px-4 py-1.5 font-mono text-[11px] text-ink-2 hover:text-ink transition-colors cursor-pointer"
          >
            {cancelLabel ?? (isAr ? "إلغاء" : "Cancel")}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`rounded-full px-4 py-1.5 font-mono text-[11px] font-semibold text-[#FAF0DC] hover:opacity-90 transition-opacity cursor-pointer ${
              danger ? "bg-[#B83227]" : "bg-terracotta"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
