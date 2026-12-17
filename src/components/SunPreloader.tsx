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

export function SunPreloader() {
  const overlayRef = useRef<HTMLDivElement>(null);
  const sunRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const shouldSkip = useSyncExternalStore(
    emptySubscribe,
    getShouldSkipIntro,
    () => true
  );
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (shouldSkip || done) return;

    window.sessionStorage.setItem("shams-intro-seen", "1");

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => setDone(true),
      });

      tl.fromTo(
        sunRef.current,
        { y: 40, scale: 0.7, opacity: 0 },
        { y: 0, scale: 1, opacity: 1, duration: 0.45, ease: "power3.out" }
      )
        .fromTo(
          titleRef.current,
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.35, ease: "power2.out" },
          "-=0.2"
        )
        .to(overlayRef.current, {
          yPercent: -100,
          duration: 0.55,
          ease: "power3.inOut",
          delay: 0.15,
        });
    });

    return () => ctx.revert();
  }, [shouldSkip, done]);

  if (shouldSkip || done) return null;

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-page text-ink"
    >
      <div
        ref={sunRef}
        className="relative h-20 w-20 rounded-full bg-terracotta overflow-hidden shadow-[0_0_50px_rgba(220,107,65,0.35)]"
      >
        <div className="absolute bottom-0 inset-x-0 h-8 bg-espresso/90" />
        <div className="absolute bottom-5 inset-x-3 h-[2px] bg-cream/90" />
        <div className="absolute bottom-3 inset-x-5 h-[2px] bg-cream/75" />
      </div>
      <div
        ref={titleRef}
        className="mt-5 font-serif text-2xl tracking-[0.18em] uppercase text-ink"
      >
        Shamsgiyat
      </div>
    </div>
  );
}
