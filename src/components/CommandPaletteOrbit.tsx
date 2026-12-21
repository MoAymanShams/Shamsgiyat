"use client";

import type { ReactNode } from "react";
import { Search, X } from "lucide-react";

export interface OrbitItem {
  id: string;
  label: string;
  hint?: string;
  accent?: string;
  icon: ReactNode;
  onSelect: () => void;
}

interface CommandPaletteOrbitProps {
  items: OrbitItem[];
  activeIndex: number;
  onHover: (idx: number) => void;
  onClose: () => void;
  query: string;
  onQueryChange: (val: string) => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
  placeholder: string;
  isAr: boolean;
  active: boolean;
}

const ORBIT_RADIUS = 152;

export function CommandPaletteOrbit({
  items,
  activeIndex,
  onHover,
  onClose,
  query,
  onQueryChange,
  inputRef,
  placeholder,
  isAr,
  active,
}: CommandPaletteOrbitProps) {
  const activeItem = items[activeIndex] ?? items[0];
  const stepDeg = items.length ? 360 / items.length : 0;

  return (
    <div
      className={`palette-motion absolute inset-0 flex items-center justify-center transition-[opacity,transform] duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        active
          ? "opacity-100 scale-100 pointer-events-auto"
          : "opacity-0 scale-90 pointer-events-none"
      }`}
    >
      {/* Decorative rotating astrolabe rings (paused in balanced, hidden in minimal) */}
      <div
        aria-hidden="true"
        className="orbit-ring-slow pointer-events-none absolute inset-4 rounded-full border border-dashed border-terracotta/25"
      />
      <div
        aria-hidden="true"
        className="orbit-ring-reverse pointer-events-none absolute inset-[74px] rounded-full border border-hairline/70"
      />

      {/* Soft solar halo at center */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-48 w-48 rounded-full bg-terracotta/12 blur-2xl"
      />

      {/* 7 Orbit Nodes — fan out smoothly from center */}
      <div role="listbox" aria-label={isAr ? "وصول سريع" : "Quick access"}>
        {items.map((item, idx) => {
          const angleRad = ((-90 + idx * stepDeg) * Math.PI) / 180;
          const radius = active ? ORBIT_RADIUS : 36;
          const x = Math.cos(angleRad) * radius;
          const y = Math.sin(angleRad) * radius;
          const isSelected = idx === activeIndex;
          const scale = active ? (isSelected ? 1.24 : 1) : 0.65;

          return (
            <button
              key={item.id}
              type="button"
              role="option"
              aria-selected={isSelected}
              aria-label={item.label}
              tabIndex={active ? 0 : -1}
              onMouseEnter={() => onHover(idx)}
              onClick={item.onSelect}
              style={{
                transform: `translate(-50%, -50%) translate(${x}px, ${y}px) scale(${scale})`,
                transitionDelay: active ? `${idx * 24}ms` : "0ms",
                boxShadow:
                  active && isSelected
                    ? `0 0 22px -2px ${item.accent ?? "rgba(220,107,65,0.65)"}`
                    : undefined,
                borderColor:
                  active && isSelected
                    ? item.accent ?? "var(--terracotta)"
                    : undefined,
              }}
              className={`palette-motion absolute top-1/2 left-1/2 flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border-2 bg-elevated transition-[transform,box-shadow,border-color,opacity] duration-[320ms] ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer ${
                active
                  ? isSelected
                    ? "z-20 opacity-100"
                    : "z-10 border-hairline opacity-85 hover:opacity-100"
                  : "z-10 border-hairline opacity-0"
              }`}
            >
              {item.icon}
            </button>
          );
        })}
      </div>

      {/* Center Search Hub */}
      <div className="relative z-20 flex w-[216px] flex-col items-center gap-2.5 text-center">
        <div className="flex w-full items-center gap-2 rounded-full border border-hairline bg-page px-3.5 py-2 shadow-sm focus-within:border-terracotta/70 transition-colors">
          <Search className="h-3.5 w-3.5 shrink-0 text-terracotta" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            tabIndex={active ? 0 : -1}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder={isAr ? "ابحث..." : placeholder.split(" ")[0] + "..."}
            className="w-full min-w-0 bg-transparent text-xs text-ink placeholder:text-ink-3 focus:outline-none"
          />
          <button
            type="button"
            tabIndex={active ? 0 : -1}
            onClick={onClose}
            aria-label="Close search"
            className="text-ink-3 hover:text-ink cursor-pointer"
          >
            <X className="h-3 w-3" />
          </button>
        </div>

        {/* Active Item Preview */}
        {activeItem && (
          <div className="min-h-[44px] px-2">
            <p className="font-serif text-lg font-medium leading-tight text-ink">
              {activeItem.label}
            </p>
            {activeItem.hint && (
              <p className="mt-0.5 font-mono text-[10px] text-terracotta">
                {activeItem.hint}
              </p>
            )}
          </div>
        )}

        <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-ink-3/80">
          {isAr ? "← → للتدوير · ↵ للفتح" : "← → orbit · ↵ open"}
        </p>
      </div>
    </div>
  );
}
