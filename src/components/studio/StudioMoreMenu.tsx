"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { MoreHorizontal } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

export interface StudioMoreMenuItem {
  id: string;
  label: string;
  icon: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
  badge?: string;
}

interface StudioMoreMenuProps {
  items: StudioMoreMenuItem[];
  hasDot?: boolean;
}

export function StudioMoreMenu({ items, hasDot = false }: StudioMoreMenuProps) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={isAr ? "المزيد من الخيارات" : "More options"}
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-hairline bg-page text-ink-2 hover:text-ink hover:border-terracotta/40 transition-colors cursor-pointer"
      >
        <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
        {hasDot && (
          <span
            aria-hidden="true"
            className="absolute top-1.5 end-1.5 h-1.5 w-1.5 rounded-full bg-terracotta"
          />
        )}
      </button>

      {open && (
        <div
          role="menu"
          className="absolute end-0 top-full z-40 mt-2 w-56 origin-top-end rounded-2xl border border-hairline bg-card/98 backdrop-blur-md p-1.5 shadow-2xl transition-all duration-150"
        >
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              onClick={() => {
                setOpen(false);
                item.onClick();
              }}
              className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-start text-xs font-medium transition-colors disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer ${
                item.danger
                  ? "text-[#B83227] hover:bg-[#B83227]/10"
                  : "text-ink-2 hover:bg-page hover:text-ink"
              }`}
            >
              <span className="inline-flex items-center gap-2.5">
                {item.icon}
                <span>{item.label}</span>
              </span>
              {item.badge && (
                <span
                  dir="ltr"
                  className="rounded-full bg-elevated px-1.5 py-0.5 font-mono text-[9px] text-ink-3"
                >
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
