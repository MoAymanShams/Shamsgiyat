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

type CursorContrastTone = "default" | "on-dark" | "on-light";

let colorProbeCtx: CanvasRenderingContext2D | null | undefined;

function getColorProbeCtx(): CanvasRenderingContext2D | null {
  if (colorProbeCtx !== undefined) return colorProbeCtx;
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  colorProbeCtx = canvas.getContext("2d", { willReadFrequently: true });
  return colorProbeCtx;
}

/** Resolves ANY CSS Color (rgb, hex, oklch, oklab, color-mix, color(srgb)) to [r, g, b, a 0..1]. */
function parseColorRgb(raw: string): [number, number, number, number] | null {
  const s = raw.trim();
  if (!s || s === "transparent") return null;

  const ctx = getColorProbeCtx();
  if (!ctx) return null;

  ctx.clearRect(0, 0, 1, 1);
  ctx.fillStyle = "rgba(0, 0, 0, 0)";
  ctx.fillStyle = s;
  ctx.fillRect(0, 0, 1, 1);
  const data = ctx.getImageData(0, 0, 1, 1).data;
  return [data[0], data[1], data[2], data[3] / 255];
}

function relativeLuminance(r: number, g: number, b: number): number {
  const toLinear = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatio(lum1: number, lum2: number): number {
  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);
  return (lighter + 0.05) / (darker + 0.05);
}

function getEffectiveBackgroundLuminance(el: HTMLElement | null): number | null {
  // Alpha-composite translucent layers (e.g. bg-terracotta/80 over cream/dusk) top-down.
  const layers: Array<[number, number, number, number]> = [];
  let node: HTMLElement | null = el;
  while (node && node !== document.documentElement) {
    const parsed = parseColorRgb(window.getComputedStyle(node).backgroundColor);
    if (parsed && parsed[3] > 0.02) {
      layers.push(parsed);
      if (parsed[3] >= 0.98) break;
    }
    node = node.parentElement;
  }

  if (layers.length === 0 || layers[layers.length - 1][3] < 0.98) {
    const rootBg = parseColorRgb(
      window.getComputedStyle(document.body).backgroundColor
    );
    if (rootBg && rootBg[3] > 0.02) {
      layers.push([rootBg[0], rootBg[1], rootBg[2], 1]);
    }
  }

  if (layers.length === 0) return null;

  // Composite from deepest backdrop upward.
  let [r, g, b] = layers[layers.length - 1];
  for (let i = layers.length - 2; i >= 0; i--) {
    const [lr, lg, lb, a] = layers[i];
    r = lr * a + r * (1 - a);
    g = lg * a + g * (1 - a);
    b = lb * a + b * (1 - a);
  }
  return relativeLuminance(r, g, b);
}

function detectContrastTone(target: HTMLElement | null): CursorContrastTone {
  if (!target) return "default";
  const bgLum = getEffectiveBackgroundLuminance(target);
  if (bgLum === null) return "default";

  // Read the active accent color (--terracotta), respecting app theme scopes too.
  const scopeEl = target.closest("#app-theme-root") || document.documentElement;
  const accentRaw = window
    .getComputedStyle(scopeEl)
    .getPropertyValue("--terracotta");
  const accentRgb = parseColorRgb(accentRaw) ?? [220, 107, 65, 1];
  const accentLum = relativeLuminance(accentRgb[0], accentRgb[1], accentRgb[2]);

  // Keep brand terracotta when contrast is clear.
  if (contrastRatio(bgLum, accentLum) >= 3.0) return "default";

  // Favor warm cream (#FAF0DC) on terracotta/mid-dark surfaces to match the brand palette;
  // use espresso (#1E0F09) only on genuinely bright surfaces (e.g. pale peach).
  return bgLum > 0.45 ? "on-light" : "on-dark";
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
  const [tone, setTone] = useState<CursorContrastTone>("default");
  const lastTargetRef = useRef<EventTarget | null>(null);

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

    let transitionRafId = 0;
    let transitionStopAt = 0;

    const stopTransitionProbe = () => {
      if (transitionRafId) {
        cancelAnimationFrame(transitionRafId);
        transitionRafId = 0;
      }
    };

    const startTransitionProbe = (durationMs = 360) => {
      stopTransitionProbe();
      transitionStopAt = performance.now() + durationMs;
      const tick = () => {
        const current = lastTargetRef.current as HTMLElement | null;
        if (current) {
          setTone(detectContrastTone(current));
        }
        if (performance.now() < transitionStopAt) {
          transitionRafId = requestAnimationFrame(tick);
        } else {
          transitionRafId = 0;
        }
      };
      transitionRafId = requestAnimationFrame(tick);
    };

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
      const target = e.target as HTMLElement | null;
      setMode(detectCursorMode(target, e.clientX, e.clientY));
      if (target !== lastTargetRef.current) {
        lastTargetRef.current = target;
        setTone(detectContrastTone(target));
        stopTransitionProbe();
      }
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
    const onTransitionRun = (e: TransitionEvent) => {
      if (e.propertyName !== "background-color" && e.propertyName !== "color") {
        return;
      }
      const current = lastTargetRef.current as HTMLElement | null;
      if (current && (e.target === current || (e.target as Node)?.contains?.(current))) {
        startTransitionProbe(Math.min(600, Math.max(240, e.elapsedTime * 1000 + 360)));
      }
    };
    const onTransitionEnd = (e: TransitionEvent) => {
      if (e.propertyName !== "background-color" && e.propertyName !== "color") {
        return;
      }
      stopTransitionProbe();
      const current = lastTargetRef.current as HTMLElement | null;
      if (current) {
        setTone(detectContrastTone(current));
      }
    };

    window.addEventListener("mousemove", onMouseMove, {
      passive: true,
      capture: true,
    });
    window.addEventListener("pointerout", onPointerOut, { passive: true });
    window.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);
    document.addEventListener("mouseleave", onMouseLeave);
    document.addEventListener("mouseenter", onMouseEnter);
    document.addEventListener("transitionrun", onTransitionRun, {
      passive: true,
      capture: true,
    });
    document.addEventListener("transitionend", onTransitionEnd, {
      passive: true,
      capture: true,
    });

    return () => {
      stopTransitionProbe();
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      document.body.classList.remove("has-editorial-cursor");
      window.removeEventListener("mousemove", onMouseMove, { capture: true });
      window.removeEventListener("pointerout", onPointerOut);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      document.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("mouseenter", onMouseEnter);
      document.removeEventListener("transitionrun", onTransitionRun, {
        capture: true,
      });
      document.removeEventListener("transitionend", onTransitionEnd, {
        capture: true,
      });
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

  const isOnDark = tone === "on-dark";
  const isOnLight = tone === "on-light";

  const accentTextClass = isOnDark
    ? "text-[#FAF0DC]"
    : isOnLight
    ? "text-[#1E0F09]"
    : "text-terracotta";

  const accentDotClass = isOnDark
    ? "bg-[#FAF0DC]"
    : isOnLight
    ? "bg-[#1E0F09]"
    : "bg-terracotta";

  const ringAccentColors = isOnDark
    ? {
        solid: "border-[#FAF0DC] bg-[#FAF0DC]/18",
        mid: "border-[#FAF0DC]/90 bg-[#FAF0DC]/12",
        soft: "border-[#FAF0DC]/75 bg-[#FAF0DC]/10",
      }
    : isOnLight
    ? {
        solid: "border-[#1E0F09] bg-[#1E0F09]/12",
        mid: "border-[#1E0F09]/85 bg-[#1E0F09]/8",
        soft: "border-[#1E0F09]/70 bg-[#1E0F09]/6",
      }
    : {
        solid: "border-terracotta bg-terracotta/15",
        mid: "border-terracotta/80 bg-terracotta/5",
        soft: "border-terracotta/70 bg-terracotta/8",
      };

  const ringShapeClass =
    mode === "upload"
      ? `h-16 w-16 border-dashed backdrop-blur-[1px] ${ringAccentColors.solid}`
      : isExpanded
      ? `h-16 w-16 backdrop-blur-[1px] ${ringAccentColors.solid}`
      : isMagnetic
      ? `h-11 w-11 ${ringAccentColors.mid}`
      : isText
      ? `h-9 w-9 ${ringAccentColors.soft}`
      : isLink || isDropdown || isResize
      ? `h-10 w-10 ${ringAccentColors.soft}`
      : isDisabled
      ? "h-8 w-8 border-ink-3/40 bg-transparent"
      : isOnDark
      ? "h-8 w-8 border-[#FAF0DC]/75 bg-transparent"
      : isOnLight
      ? "h-8 w-8 border-[#1E0F09]/65 bg-transparent"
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
            )} font-mono text-[9px] font-bold uppercase tracking-[0.18em] ${accentTextClass}`}
          >
            VIEW
          </span>
          <span
            className={`${glyphClass(
              mode === "orbit"
            )} font-mono text-[9px] font-bold uppercase tracking-[0.18em] ${accentTextClass}`}
          >
            {pressed ? "DRAG" : "3D"}
          </span>
          <span
            className={`${glyphClass(
              mode === "download"
            )} font-mono text-[10px] font-bold ${accentTextClass}`}
          >
            GET ↓
          </span>
          <span
            className={`${glyphClass(
              mode === "upload"
            )} font-mono text-sm font-bold ${accentTextClass}`}
          >
            ↑
          </span>
          <span
            className={`${glyphClass(
              mode === "copy"
            )} font-mono text-[9px] font-bold uppercase tracking-[0.16em] ${accentTextClass}`}
          >
            {copiedFlash ? "✓" : "COPY"}
          </span>
          <span
            className={`${glyphClass(
              isLink
            )} font-mono text-xs font-bold leading-none ${accentTextClass}`}
          >
            ↗
          </span>
          <span
            className={`${glyphClass(
              isDropdown
            )} font-mono text-xs font-bold leading-none ${accentTextClass}`}
          >
            ▾
          </span>
          <span
            className={`${glyphClass(
              isResize
            )} font-mono text-sm font-bold leading-none ${accentTextClass}`}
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
        className={`pointer-events-none fixed top-0 left-0 z-[111] -translate-x-1/2 -translate-y-1/2 rounded-full ${accentDotClass} transition-[width,height,background-color,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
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
