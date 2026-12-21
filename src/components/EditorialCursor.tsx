"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import gsap from "gsap";
import { usePerformance } from "@/components/PerformanceProvider";

type CursorMode =
  | "default"
  | "inspect"
  | "orbit"
  | "magnetic"
  | "text"
  | "resize"
  | "link"
  | "download"
  | "upload"
  | "copy"
  | "dropdown"
  | "disabled";

const NON_TEXT_INPUT_TYPES = new Set([
  "button",
  "checkbox",
  "color",
  "file",
  "hidden",
  "image",
  "radio",
  "range",
  "reset",
  "submit",
]);

const DOWNLOAD_EXT_RE = /\.(apk|exe|zip|dmg|msi|tar|gz)(\?.*)?$/i;

function isTextareaResizeCorner(clientX: number, clientY: number): boolean {
  const textareas = document.querySelectorAll("textarea");
  for (let i = 0; i < textareas.length; i++) {
    const textarea = textareas[i];
    const style = window.getComputedStyle(textarea);
    if (style.resize === "none") continue;
    const rect = textarea.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) continue;
    const isRtl =
      style.direction === "rtl" || document.documentElement.dir === "rtl";
    const nearBottom =
      clientY >= rect.bottom - 26 && clientY <= rect.bottom + 8;
    const nearCornerX = isRtl
      ? clientX >= rect.left - 8 && clientX <= rect.left + 26
      : clientX >= rect.right - 26 && clientX <= rect.right + 8;
    if (nearBottom && nearCornerX) return true;
  }
  return false;
}

function isTextInputTarget(el: HTMLElement | null): boolean {
  if (!el) return false;
  const field = el.closest("input, textarea, [contenteditable='true']");
  if (!field) return false;
  if (field.tagName === "INPUT") {
    const type = ((field as HTMLInputElement).type || "text").toLowerCase();
    return !NON_TEXT_INPUT_TYPES.has(type);
  }
  return true;
}

function detectCursorMode(
  target: HTMLElement | null,
  clientX?: number,
  clientY?: number
): CursorMode {
  if (!target) return "default";

  // 1. Disabled controls
  const disabledEl = target.closest(
    "button:disabled, input:disabled, textarea:disabled, select:disabled, [aria-disabled='true']"
  );
  if (disabledEl) return "disabled";

  // 2. Textarea resize corner (check geometry directly so native resizer never steals target)
  if (
    clientX !== undefined &&
    clientY !== undefined &&
    isTextareaResizeCorner(clientX, clientY)
  ) {
    return "resize";
  }

  // 3. Text inputs
  if (isTextInputTarget(target)) return "text";

  // 4. Explicit data-cursor attribute
  const cursorEl = target.closest("[data-cursor]") as HTMLElement | null;
  if (cursorEl?.dataset.cursor) {
    return cursorEl.dataset.cursor as CursorMode;
  }

  // 5. File dropzone labels
  const label = target.closest("label");
  if (label?.querySelector("input[type='file']")) return "upload";

  // 6. Downloads & links
  const anchor = target.closest("a[href]") as HTMLAnchorElement | null;
  if (anchor) {
    const href = anchor.getAttribute("href") || "";
    if (anchor.hasAttribute("download") || DOWNLOAD_EXT_RE.test(href)) {
      return "download";
    }
    return "link";
  }

  // 7. Select / dropdown / FAQ accordion triggers
  if (target.closest("select, [aria-haspopup], [aria-expanded]")) {
    return "dropdown";
  }

  // 8. Copy buttons (detected by label/aria-label)
  const btn = target.closest("button, [role='button']") as HTMLElement | null;
  if (btn) {
    const hint = `${btn.getAttribute("aria-label") || ""} ${
      btn.textContent || ""
    }`.toLowerCase();
    if (hint.includes("copy") || hint.includes("نسخ")) return "copy";
    return "magnetic";
  }

  return "default";
}

function glyphClass(active: boolean) {
  return `pointer-events-none absolute inset-0 flex items-center justify-center transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
    active ? "opacity-100 scale-100" : "opacity-0 scale-50"
  }`;
}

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
  const copyTimerRef = useRef<number | null>(null);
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
  const [pressed, setPressed] = useState(false);
  const [copiedFlash, setCopiedFlash] = useState(false);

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
      // Hide gracefully when approaching or entering the native scrollbar gutter
      const hasVerticalScrollbar =
        document.documentElement.scrollHeight > window.innerHeight;
      const isRtl = document.documentElement.dir === "rtl";
      const edgeThreshold = 18;
      const nearScrollbar =
        hasVerticalScrollbar &&
        (isRtl
          ? e.clientX <= edgeThreshold
          : e.clientX >= document.documentElement.clientWidth - edgeThreshold);
      if (nearScrollbar) {
        setVisible(false);
        return;
      }

      setVisible(true);
      xDot(e.clientX);
      yDot(e.clientY);
      xRing(e.clientX);
      yRing(e.clientY);
      setMode(
        detectCursorMode(e.target as HTMLElement | null, e.clientX, e.clientY)
      );
    };

    const onPointerOut = (e: PointerEvent) => {
      if (!e.relatedTarget) {
        setVisible(false);
      }
    };

    const onMouseDown = (e: MouseEvent) => {
      setPressed(true);
      if (
        detectCursorMode(
          e.target as HTMLElement | null,
          e.clientX,
          e.clientY
        ) === "copy"
      ) {
        setCopiedFlash(true);
        if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
        copyTimerRef.current = window.setTimeout(
          () => setCopiedFlash(false),
          900
        );
      }
    };
    const onMouseUp = () => setPressed(false);
    const onMouseLeave = () => setVisible(false);
    const onMouseEnter = () => setVisible(true);

    window.addEventListener("mousemove", onMouseMove, {
      passive: true,
      capture: true,
    });
    window.addEventListener("pointerout", onPointerOut, { passive: true });
    window.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);
    document.addEventListener("mouseleave", onMouseLeave);
    document.addEventListener("mouseenter", onMouseEnter);

    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      document.body.classList.remove("has-editorial-cursor");
      window.removeEventListener("mousemove", onMouseMove, { capture: true });
      window.removeEventListener("pointerout", onPointerOut);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      document.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("mouseenter", onMouseEnter);
    };
  }, [enabled]);

  if (!enabled) return null;

  const isExpanded =
    mode === "inspect" ||
    mode === "orbit" ||
    mode === "download" ||
    mode === "upload" ||
    mode === "copy";
  const isMagnetic = mode === "magnetic";
  const isText = mode === "text";
  const isResize = mode === "resize";
  const isLink = mode === "link";
  const isDropdown = mode === "dropdown";
  const isDisabled = mode === "disabled";

  const ringShapeClass =
    mode === "upload"
      ? "h-16 w-16 border-terracotta border-dashed bg-terracotta/10 backdrop-blur-[1px]"
      : isExpanded
      ? "h-16 w-16 border-terracotta bg-terracotta/15 backdrop-blur-[1px]"
      : isMagnetic
      ? "h-11 w-11 border-terracotta/80 bg-terracotta/5"
      : isText
      ? "h-9 w-9 border-terracotta/60 bg-terracotta/5"
      : isLink || isDropdown || isResize
      ? "h-10 w-10 border-terracotta/70 bg-terracotta/8"
      : isDisabled
      ? "h-8 w-8 border-ink-3/40 bg-transparent"
      : "h-8 w-8 border-ink-2/45 bg-transparent";

  const ringOpacityClass = !visible
    ? "opacity-0"
    : isDisabled
    ? "opacity-40"
    : "opacity-100";

  const showDot =
    visible &&
    !isExpanded &&
    !isLink &&
    !isDropdown &&
    !isResize &&
    !isDisabled;

  return (
    <>
      {/* Outer Solar Ring (GSAP owns outer transform exclusively) */}
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[110] -translate-x-1/2 -translate-y-1/2"
      >
        <div
          className={`relative flex items-center justify-center rounded-full border transition-[width,height,background-color,border-color,opacity,scale] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${ringOpacityClass} ${ringShapeClass} ${
            pressed ? "scale-90" : "scale-100"
          }`}
        >
          <span
            className={`${glyphClass(
              mode === "inspect"
            )} font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-terracotta`}
          >
            VIEW
          </span>
          <span
            className={`${glyphClass(
              mode === "orbit"
            )} font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-terracotta`}
          >
            {pressed ? "DRAG" : "3D"}
          </span>
          <span
            className={`${glyphClass(
              mode === "download"
            )} font-mono text-[10px] font-bold text-terracotta`}
          >
            GET ↓
          </span>
          <span
            className={`${glyphClass(
              mode === "upload"
            )} font-mono text-sm font-bold text-terracotta`}
          >
            ↑
          </span>
          <span
            className={`${glyphClass(
              mode === "copy"
            )} font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-terracotta`}
          >
            {copiedFlash ? "✓" : "COPY"}
          </span>
          <span
            className={`${glyphClass(
              isLink
            )} font-mono text-xs font-bold leading-none text-terracotta`}
          >
            ↗
          </span>
          <span
            className={`${glyphClass(
              isDropdown
            )} font-mono text-xs font-bold leading-none text-terracotta`}
          >
            ▾
          </span>
          <span
            className={`${glyphClass(
              isResize
            )} font-mono text-sm font-bold leading-none text-terracotta`}
          >
            ↕
          </span>
          <span className={glyphClass(isDisabled)}>
            <span className="h-[1.5px] w-4 -rotate-45 rounded-full bg-ink-3/70" />
          </span>
        </div>
      </div>

      {/* Inner Precision Dot (morphs into vertical line over text inputs) */}
      <div
        ref={dotRef}
        aria-hidden="true"
        className={`pointer-events-none fixed top-0 left-0 z-[111] -translate-x-1/2 -translate-y-1/2 rounded-full bg-terracotta transition-[width,height,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          !showDot
            ? "h-1 w-1 opacity-0"
            : isText
            ? "h-4 w-[2px] opacity-100"
            : "h-1.5 w-1.5 opacity-100"
        }`}
      />
    </>
  );
}
