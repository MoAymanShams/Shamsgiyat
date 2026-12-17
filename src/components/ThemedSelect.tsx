"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

interface ThemedSelectProps<T extends string> {
  label: string;
  value: T;
  options: readonly T[];
  onChange: (value: T) => void;
}

export function ThemedSelect<T extends string>({
  label,
  value,
  options,
  onChange,
}: ThemedSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <span className="block font-mono text-[10px] uppercase mb-1 opacity-75">
        {label}
      </span>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex w-full items-center justify-between rounded-xl px-3 py-2 font-mono text-xs transition-colors cursor-pointer"
        style={{
          backgroundColor: "var(--app-bg, var(--surface-page))",
          border: `1px solid ${
            open
              ? "var(--app-accent, var(--terracotta))"
              : "var(--app-border, var(--border-hairline))"
          }`,
          color: "var(--app-ink, var(--ink-primary))",
        }}
      >
        <span className="truncate">{value}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
          style={{ color: "var(--app-accent, var(--terracotta))" }}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute left-0 right-0 z-50 mt-1.5 max-h-48 overflow-y-auto rounded-xl p-1.5 shadow-2xl backdrop-blur-md"
          style={{
            backgroundColor: "var(--app-surface, var(--surface-elevated))",
            border: "1px solid var(--app-border, var(--border-hairline))",
            color: "var(--app-ink, var(--ink-primary))",
          }}
        >
          {options.map((opt) => {
            const selected = opt === value;
            return (
              <li key={opt}>
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onChange(opt);
                    setOpen(false);
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 font-mono text-xs transition-colors cursor-pointer"
                  style={{
                    backgroundColor: selected
                      ? "color-mix(in srgb, var(--app-accent, var(--terracotta)) 18%, transparent)"
                      : "transparent",
                    color: selected
                      ? "var(--app-accent, var(--terracotta))"
                      : "var(--app-ink, var(--ink-primary))",
                  }}
                >
                  <span className="truncate">{opt}</span>
                  {selected && <Check className="h-3.5 w-3.5 shrink-0" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
