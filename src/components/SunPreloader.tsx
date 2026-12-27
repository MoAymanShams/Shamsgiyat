"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import gsap from "gsap";

const emptySubscribe = () => () => {};

function getShouldSkipIntro() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const minimal =
    document.documentElement.getAttribute("data-perf") === "minimal";
  const seen = window.sessionStorage.getItem("shams-intro-seen");
  return reduced || minimal || Boolean(seen);
}

const INTRO_RINGS = [
  { r: 30, strokeWidth: 1.7, op: 0.88, dash: undefined },
  { r: 44, strokeWidth: 1.25, op: 0.62, dash: undefined },
  { r: 58, strokeWidth: 0.95, op: 0.4, dash: "5 5" },
  { r: 72, strokeWidth: 0.75, op: 0.24, dash: "2 6" },
];

export function SunPreloader() {
  const overlayRef = useRef<HTMLDivElement>(null);
  const sunRef = useRef<SVGCircleElement>(null);
  const ringsRef = useRef<(SVGCircleElement | null)[]>([]);
  const titleRef = useRef<HTMLDivElement>(null);
  const shouldSkip = useSyncExternalStore(
    emptySubscribe,
    getShouldSkipIntro,
    () => true
  );
  const [done, setDone] = useState(false);
  const [replaying, setReplaying] = useState(false);

  useEffect(() => {
    const onSunrise = () => {
      setDone(false);
      setReplaying(true);
    };
    window.addEventListener("shams:sunrise", onSunrise);
    return () => window.removeEventListener("shams:sunrise", onSunrise);
  }, []);

  useEffect(() => {
    if ((!replaying && shouldSkip) || done) return;

    window.sessionStorage.setItem("shams-intro-seen", "1");

    const ctx = gsap.context(() => {
      const rings = ringsRef.current.filter(Boolean) as SVGCircleElement[];
      const tl = gsap.timeline({
        onComplete: () => setDone(true),
      });

      // 1. Central sun disc settles cleanly (tightened for crisp Speed Index)
      tl.fromTo(
        sunRef.current,
        { scale: 0.7, opacity: 0, transformOrigin: "center center" },
        {
          scale: 1,
          opacity: 1,
          duration: 0.24,
          ease: "power3.out",
          transformOrigin: "center center",
        }
      )
        // 2. Exhale: 4 distinct orbital rings radiate outward in a staggered wave
        .fromTo(
          rings,
          { scale: 0.35, opacity: 0, transformOrigin: "center center" },
          {
            scale: 1,
            opacity: (i: number) => INTRO_RINGS[i]?.op ?? 0.5,
            duration: 0.28,
            stagger: 0.035,
            ease: "power2.out",
            transformOrigin: "center center",
          },
          "-=0.14"
        )
        // 3. Brand wordmark fades gently in
        .fromTo(
          titleRef.current,
          { y: 10, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.22, ease: "power2.out" },
          "-=0.2"
        )
        // 4. Cinematic exit: rings expand outward as the overlay fades cleanly into the site
        .to(
          rings,
          {
            scale: 1.95,
            opacity: 0,
            duration: 0.28,
            stagger: 0.02,
            ease: "power2.in",
            transformOrigin: "center center",
          },
          "+=0.08"
        )
        .to(
          sunRef.current,
          {
            scale: 1.25,
            opacity: 0,
            duration: 0.24,
            ease: "power2.in",
            transformOrigin: "center center",
          },
          "<"
        )
        .to(
          overlayRef.current,
          {
            opacity: 0,
            duration: 0.42,
            ease: "power2.inOut",
          },
          "-=0.32"
        );
    });

    return () => ctx.revert();
  }, [replaying, shouldSkip, done]);

  if ((!replaying && shouldSkip) || done) return null;

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-page text-ink"
    >
      <svg viewBox="0 0 200 200" className="h-44 w-44 overflow-visible">
        <defs>
          <radialGradient id="preloader-sun-grad" cx="42%" cy="38%" r="65%">
            <stop offset="0%" stopColor="var(--nf-highlight)" />
            <stop offset="55%" stopColor="var(--nf-accent)" />
            <stop offset="100%" stopColor="var(--nf-accent-deep)" />
          </radialGradient>
        </defs>

        {INTRO_RINGS.map((ring, idx) => (
          <circle
            key={idx}
            ref={(el) => {
              ringsRef.current[idx] = el;
            }}
            cx="100"
            cy="100"
            r={ring.r}
            fill="none"
            stroke="var(--nf-accent)"
            strokeWidth={ring.strokeWidth}
            strokeDasharray={ring.dash}
            opacity="0"
          />
        ))}

        <circle
          ref={sunRef}
          cx="100"
          cy="100"
          r="16"
          fill="url(#preloader-sun-grad)"
          opacity="0"
        />
      </svg>

      <div
        ref={titleRef}
        className="mt-3 font-serif text-xl tracking-[0.24em] uppercase text-ink"
      >
        Shamsgiyat
      </div>
    </div>
  );
}
