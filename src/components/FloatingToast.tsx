"use client";

import { useEffect, useState, type ReactNode } from "react";

interface FloatingToastProps {
  open: boolean;
  children: ReactNode;
  className?: string;
}

const EXIT_DURATION_MS = 240;

/**
 * Site-wide floating bottom pill toast with smooth GPU entrance and exit animations.
 * Keeps content mounted until the exit animation completes (with a safe timeout
 * fallback for reduced-motion / minimal performance modes).
 */
export function FloatingToast({
  open,
  children,
  className = "",
}: FloatingToastProps) {
  const [rendered, setRendered] = useState(open);

  if (open && !rendered) {
    setRendered(true);
  }

  useEffect(() => {
    if (open || !rendered) return;
    const timer = window.setTimeout(() => {
      setRendered(false);
    }, EXIT_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [open, rendered]);

  if (!rendered) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 left-1/2 z-[95] -translate-x-1/2 max-w-[calc(100vw-2rem)] ${
        open ? "" : "pointer-events-none"
      }`}
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div
        onAnimationEnd={(e) => {
          if (!open && e.animationName === "toast-out") {
            setRendered(false);
          }
        }}
        className={`${
          open ? "toast-in" : "toast-out"
        } inline-flex items-center gap-2.5 rounded-full border border-terracotta/45 bg-page/92 px-5 py-2.5 text-xs font-medium text-ink shadow-xl backdrop-blur-md ${className}`}
      >
        {children}
      </div>
    </div>
  );
}
