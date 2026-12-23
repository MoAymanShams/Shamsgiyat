/**
 * Scrolls smoothly to an element or vertical offset using Lenis when available,
 * falling back cleanly to native scrolling in balanced/minimal modes.
 */
export function scrollToTarget(
  target: HTMLElement | number,
  options?: { offset?: number; duration?: number }
) {
  if (typeof window === "undefined") return;
  const offset = options?.offset ?? 0;
  const prefersReducedMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lenis = window.__shamsLenis;

  if (lenis) {
    lenis.scrollTo(target, {
      duration: options?.duration ?? 1.0,
      offset,
      immediate: prefersReducedMotion,
    });
    return;
  }

  const behavior: ScrollBehavior = prefersReducedMotion ? "auto" : "smooth";

  if (typeof target === "number") {
    window.scrollTo({ top: target + offset, behavior });
  } else if (offset !== 0) {
    const top = target.getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({ top, behavior });
  } else {
    target.scrollIntoView({ behavior, block: "start" });
  }
}
