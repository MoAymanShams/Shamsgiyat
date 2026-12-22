"use client";

import { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { usePerformance } from "@/components/PerformanceProvider";

const KhayalStudioBackdrop = dynamic(
  () =>
    import("@/components/apps/khayal/KhayalStudioBackdrop").then(
      (m) => m.KhayalStudioBackdrop
    ),
  { ssr: false }
);

const RadioWebGLField = dynamic(
  () =>
    import("@/components/apps/shams-radio/RadioWebGLField").then(
      (m) => m.RadioWebGLField
    ),
  { ssr: false }
);

/**
 * Scroll-reactive solar ambient gradient backdrop with a subtle Islamic
 * geometric lattice watermark. Automatically adapts to Daylight / Dusk modes.
 */
export function AmbientSolarBackdrop({
  isDark,
  appId,
}: {
  isDark: boolean;
  appId?: string;
}) {
  const { mode } = usePerformance();

  // Minimal / still-detecting → one static, GPU-free backdrop for every app.
  if (mode === "minimal" || mode === "pending") {
    return <DefaultSolarBackdrop isDark={isDark} staticOnly />;
  }

  if (appId === "khayal") {
    return <KhayalStudioBackdrop isDark={isDark} />;
  }
  if (appId === "shams-radio") {
    return <RadioWebGLField isDark={isDark} />;
  }

  return <DefaultSolarBackdrop isDark={isDark} />;
}

function DefaultSolarBackdrop({
  isDark,
  staticOnly = false,
}: {
  isDark: boolean;
  staticOnly?: boolean;
}) {
  const orbTopRef = useRef<HTMLDivElement>(null);
  const orbBottomRef = useRef<HTMLDivElement>(null);
  const orbGoldRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (staticOnly) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let rafId = 0;

    const updateOrbs = () => {
      rafId = 0;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));

      // Smooth parabolic solar arc from top-right to lower-left
      const arcAngle = progress * Math.PI;
      if (orbTopRef.current) {
        const tx = -Math.sin(arcAngle) * 180 + (progress - 0.5) * 90;
        const ty = progress * 240 - Math.sin(arcAngle) * 60;
        const scale = 1 + Math.sin(arcAngle) * 0.18;
        orbTopRef.current.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`;
      }

      if (orbBottomRef.current) {
        const tx = Math.sin(arcAngle) * 160;
        const ty = -progress * 180;
        const scale = 1 + progress * 0.2;
        orbBottomRef.current.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`;
      }

      // Warm gold orb intensifies smoothly as the user approaches Downloads
      if (orbGoldRef.current) {
        const ty = -progress * 110;
        orbGoldRef.current.style.transform = `translate3d(0, ${ty}px, 0)`;
        orbGoldRef.current.style.opacity = String(
          (isDark ? 0.14 : 0.2) + progress * (isDark ? 0.16 : 0.2)
        );
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateOrbs);
      }
    };

    updateOrbs();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isDark, staticOnly]);

  const patternSvg = encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="72" height="72" viewBox="0 0 72 72" fill="none"><path d="M36 0L72 36L36 72L0 36Z" stroke="${
      isDark ? "#E6C67E" : "#6E3577"
    }" stroke-width="0.75" stroke-opacity="${
      isDark ? "0.08" : "0.075"
    }"/><circle cx="36" cy="36" r="6" stroke="${
      isDark ? "#E6C67E" : "#B37D1E"
    }" stroke-width="0.6" stroke-opacity="${isDark ? "0.06" : "0.07"}"/></svg>`
  );

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Subtle Islamic geometric diamond lattice */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `url("data:image/svg+xml,${patternSvg}")`,
          backgroundSize: "72px 72px",
        }}
      />

      {/* Top solar halo moving along a curved arc */}
      <div
        ref={orbTopRef}
        className="absolute -top-36 -end-28 h-[560px] w-[560px] rounded-full will-change-transform transition-colors duration-500"
        style={{
          background:
            "radial-gradient(circle, var(--app-accent) 0%, var(--app-surface) 44%, transparent 72%)",
          opacity: isDark ? 0.24 : 0.34,
          filter: "blur(64px)",
        }}
      />

      {/* Mid/bottom horizon wash */}
      <div
        ref={orbBottomRef}
        className="absolute -bottom-40 -start-32 h-[620px] w-[620px] rounded-full will-change-transform transition-colors duration-500"
        style={{
          background:
            "radial-gradient(circle, var(--app-accent) 0%, var(--app-surface) 46%, transparent 74%)",
          opacity: isDark ? 0.24 : 0.36,
          filter: "blur(76px)",
        }}
      />

      {/* Warm gold solar shift near lower sections */}
      <div
        ref={orbGoldRef}
        className="absolute bottom-[-120px] end-[-80px] h-[520px] w-[520px] rounded-full will-change-transform transition-colors duration-500"
        style={{
          background:
            "radial-gradient(circle, var(--app-gold) 0%, transparent 70%)",
          opacity: isDark ? 0.16 : 0.22,
          filter: "blur(72px)",
        }}
      />

      {/* Full-viewport tonal gradient wash */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          background:
            "linear-gradient(155deg, var(--app-surface) 0%, transparent 45%, var(--app-surface) 100%)",
          opacity: isDark ? 0.42 : 0.72,
        }}
      />
    </div>
  );
}
