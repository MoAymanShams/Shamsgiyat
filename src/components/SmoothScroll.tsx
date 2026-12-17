"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePerformance } from "@/components/PerformanceProvider";

gsap.registerPlugin(ScrollTrigger);

declare global {
  interface Window {
    __shamsLenis?: Lenis;
  }
}

/**
 * Lenis smooth scrolling — only in "full" performance mode.
 * Balanced / minimal fall back to the browser's native (cheaper) scrolling.
 */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const { mode } = usePerformance();
  const enabled = mode === "full";

  useEffect(() => {
    if (!enabled) return;

    const lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

    window.__shamsLenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Keep Lenis scroll bounds synced whenever page height changes (EN/AR switch, FAQ, Footer expand)
    const resizeObserver = new ResizeObserver(() => {
      lenis.resize();
    });
    resizeObserver.observe(document.body);

    return () => {
      delete window.__shamsLenis;
      resizeObserver.disconnect();
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      ScrollTrigger.refresh();
    };
  }, [enabled]);

  return <>{children}</>;
}
