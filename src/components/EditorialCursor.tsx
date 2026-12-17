"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import gsap from "gsap";
import { usePerformance } from "@/components/PerformanceProvider";

type CursorMode = "default" | "inspect" | "orbit" | "magnetic";

const emptySubscribe = () => () => {};

function getCursorEnabled() {
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  return finePointer && !reducedMotion;
}

export function EditorialCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const { mode: perfMode } = usePerformance();
  const deviceAllows = useSyncExternalStore(
    emptySubscribe,
    getCursorEnabled,
    () => false
  );
  // Custom cursor is a "full"-mode luxury; balanced/minimal use the native cursor.
  const enabled = deviceAllows && perfMode === "full";
  const [mode, setMode] = useState<CursorMode>("default");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!enabled) return;

    document.body.classList.add("has-editorial-cursor");

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    const xDot = gsap.quickTo(dot, "x", { duration: 0.08, ease: "power3.out" });
    const yDot = gsap.quickTo(dot, "y", { duration: 0.08, ease: "power3.out" });
    const xRing = gsap.quickTo(ring, "x", {
      duration: 0.24,
      ease: "power3.out",
    });
    const yRing = gsap.quickTo(ring, "y", {
      duration: 0.24,
      ease: "power3.out",
    });

    const onMouseMove = (e: MouseEvent) => {
      setVisible(true);
      xDot(e.clientX);
      yDot(e.clientY);
      xRing(e.clientX);
      yRing(e.clientY);

      const target = e.target as HTMLElement | null;
      const cursorEl = target?.closest("[data-cursor]") as HTMLElement | null;
      const nextMode = (cursorEl?.dataset.cursor as CursorMode) || "default";
      setMode(nextMode);
    };

    const onMouseLeave = () => setVisible(false);
    const onMouseEnter = () => setVisible(true);

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);
    document.addEventListener("mouseenter", onMouseEnter);

    return () => {
      document.body.classList.remove("has-editorial-cursor");
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("mouseenter", onMouseEnter);
    };
  }, [enabled]);

  if (!enabled) return null;

  const isExpanded = mode === "inspect" || mode === "orbit";
  const isMagnetic = mode === "magnetic";

  return (
    <>
      {/* Outer Editorial Ring */}
      <div
        ref={ringRef}
        aria-hidden="true"
        className={`pointer-events-none fixed top-0 left-0 z-[110] -translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full border transition-[width,height,background-color,border-color,opacity] duration-300 ease-out ${
          visible ? "opacity-100" : "opacity-0"
        } ${
          isExpanded
            ? "h-16 w-16 border-terracotta bg-terracotta/15 backdrop-blur-[1px]"
            : isMagnetic
            ? "h-11 w-11 border-terracotta/80 bg-terracotta/5"
            : "h-8 w-8 border-ink-2/45 bg-transparent"
        }`}
      >
        {mode === "inspect" && (
          <span className="font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-terracotta">
            VIEW
          </span>
        )}
        {mode === "orbit" && (
          <span className="font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-terracotta">
            3D
          </span>
        )}
      </div>

      {/* Inner Precision Dot */}
      <div
        ref={dotRef}
        aria-hidden="true"
        className={`pointer-events-none fixed top-0 left-0 z-[111] -translate-x-1/2 -translate-y-1/2 rounded-full bg-terracotta transition-[width,height,opacity] duration-200 ${
          visible && !isExpanded ? "h-1.5 w-1.5 opacity-100" : "h-1 w-1 opacity-0"
        }`}
      />
    </>
  );
}
