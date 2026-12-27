"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Activity, X } from "lucide-react";
import { FloatingToast } from "@/components/FloatingToast";
import { useLanguage } from "@/components/LanguageProvider";

interface OverthinkerHudProps {
  onClose: () => void;
}

export function OverthinkerHud({ onClose }: OverthinkerHudProps) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";

  const [entered, setEntered] = useState(false);
  const [closing, setClosing] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [scrollDist, setScrollDist] = useState(0);
  const [dirFlips, setDirFlips] = useState(0);
  const [clicks, setClicks] = useState(0);
  const [themeFlips, setThemeFlips] = useState(0);
  const [paletteOpens, setPaletteOpens] = useState(0);
  const [idleSec, setIdleSec] = useState(0);
  const [lastEvent, setLastEvent] = useState<"theme" | "palette" | null>(null);
  const [summaryOpen, setSummaryOpen] = useState(false);

  const lastYRef = useRef(0);
  const lastDirRef = useRef(0);
  const lastMoveRef = useRef(0);
  const closingRef = useRef(false);
  const closeTimerRef = useRef<number | null>(null);
  const unmountTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => setEntered(true));
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      if (unmountTimerRef.current !== null) {
        window.clearTimeout(unmountTimerRef.current);
        unmountTimerRef.current = null;
      }
    };
  }, []);

  const handleClose = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    setClosing(true);
    setEntered(false);
    setSummaryOpen(true);
    closeTimerRef.current = window.setTimeout(() => {
      setSummaryOpen(false);
      closeTimerRef.current = null;
      unmountTimerRef.current = window.setTimeout(() => {
        unmountTimerRef.current = null;
        onClose();
      }, 340);
    }, 2200);
  }, [onClose]);

  useEffect(() => {
    lastYRef.current = window.scrollY;
    lastMoveRef.current = Date.now();

    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - lastYRef.current;
      if (Math.abs(dy) > 4) {
        setScrollDist((d) => d + Math.abs(Math.round(dy)));
        const dir = dy > 0 ? 1 : -1;
        if (lastDirRef.current !== 0 && dir !== lastDirRef.current) {
          setDirFlips((c) => c + 1);
        }
        lastDirRef.current = dir;
      }
      lastYRef.current = y;
      lastMoveRef.current = Date.now();
    };

    const onClick = () => {
      setClicks((c) => c + 1);
      lastMoveRef.current = Date.now();
    };

    const onActivity = () => {
      lastMoveRef.current = Date.now();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      lastMoveRef.current = Date.now();
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        setPaletteOpens((p) => p + 1);
        setLastEvent("palette");
      } else if (e.key === "Escape") {
        e.stopPropagation();
        handleClose();
      }
    };

    // Observe Daylight <-> Dusk theme changes directly
    let prevTheme = document.documentElement.getAttribute("data-theme");
    const observer = new MutationObserver(() => {
      const nextTheme = document.documentElement.getAttribute("data-theme");
      if (nextTheme !== prevTheme) {
        prevTheme = nextTheme;
        setThemeFlips((t) => t + 1);
        setLastEvent("theme");
      }
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const tick = window.setInterval(() => {
      setSeconds((s) => s + 1);
      setIdleSec(Math.floor((Date.now() - lastMoveRef.current) / 1000));
    }, 1000);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("click", onClick, { passive: true });
    window.addEventListener("pointermove", onActivity, { passive: true });
    window.addEventListener("keydown", onKeyDown, true);

    return () => {
      window.clearInterval(tick);
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("click", onClick);
      window.removeEventListener("pointermove", onActivity);
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, [handleClose]);

  const quip =
    idleSec >= 6
      ? isAr
        ? "روحت تعمل شاي؟"
        : "Went to make tea?"
      : lastEvent === "theme" && themeFlips >= 2
      ? isAr
        ? "ضحى ولا غسق؟ استقر على حالك بقى!"
        : "Daylight or Dusk? Pick a lane!"
      : lastEvent === "palette" && paletteOpens >= 1
      ? isAr
        ? "شاطر… بس السر مش هنا، أو يمكن هنا!"
        : "Clever… the secret isn't there. Or is it?"
      : clicks >= 14
      ? isAr
        ? "الماوس ده عليك قسط ولا ببلاش؟"
        : "Is that mouse on warranty?"
      : dirFlips >= 6
      ? isAr
        ? "بتدور على حاجة ولا بتلعب بالبكرة؟"
        : "Looking for something or testing the scroll wheel?"
      : isAr
      ? "تحليل محلي 100% — ولا حرف بيطلع بره جهازك."
      : "100% local telemetry—zero data leaves your tab.";

  const verdict =
    paletteOpens >= 2 || themeFlips >= 3
      ? isAr
        ? "التقييم: مستكشف محترف 98% — احتمال يحمّل تطبيق: 2%."
        : "Verdict: 98% Explorer — 2% chance of downloading an app."
      : clicks >= 10 || dirFlips >= 6
      ? isAr
        ? "التقييم: فضولي متقدم 94% — احتمال يجرب التطبيقات: 6%."
        : "Verdict: 94% Curious — 6% chance of actually trying an app."
      : isAr
      ? "التقييم: زائر هادئ — بس فضولك فضحك."
      : "Verdict: Calm visitor—your curiosity gave you away.";

  return (
    <>
      <div
        role="status"
        aria-live="polite"
        style={{
          transform:
            entered && !closing
              ? "translate3d(0, 0, 0)"
              : "translate3d(0, -18px, 0)",
          opacity: entered && !closing ? 1 : 0,
          transition: closing
            ? "transform 260ms cubic-bezier(0.4, 0, 1, 1), opacity 220ms ease"
            : "transform 340ms cubic-bezier(0.22, 1, 0.36, 1), opacity 260ms ease",
        }}
        className={`fixed top-20 end-5 z-[75] w-72 max-w-[calc(100vw-2.5rem)] rounded-2xl border border-hairline bg-page/95 backdrop-blur-md p-3.5 shadow-xl space-y-2.5 will-change-transform motion-reduce:transition-none ${
          entered && !closing ? "" : "pointer-events-none"
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-terracotta">
            <span className="h-1.5 w-1.5 rounded-full bg-terracotta animate-pulse" aria-hidden="true" />
            <Activity className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isAr ? "عدّاد الفضول" : "Overthinker HUD"}</span>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label={isAr ? "إغلاق" : "Close"}
            className="rounded p-0.5 text-ink-3 hover:text-ink cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1.5 font-mono text-[10px]">
          <div className="rounded-lg bg-elevated/55 px-2 py-1.5 text-center">
            <div className="text-ink font-bold">{seconds}s</div>
            <div className="text-ink-3">{isAr ? "الزمن" : "Time"}</div>
          </div>
          <div className="rounded-lg bg-elevated/55 px-2 py-1.5 text-center">
            <div className="text-ink font-bold">{scrollDist}</div>
            <div className="text-ink-3">px</div>
          </div>
          <div className="rounded-lg bg-elevated/55 px-2 py-1.5 text-center">
            <div className="text-ink font-bold">{dirFlips}</div>
            <div className="text-ink-3">{isAr ? "تراجع" : "Flips"}</div>
          </div>
          <div className="rounded-lg bg-elevated/55 px-2 py-1.5 text-center">
            <div className="text-ink font-bold">{clicks}</div>
            <div className="text-ink-3">{isAr ? "نقرات" : "Clicks"}</div>
          </div>
          <div className="rounded-lg bg-elevated/55 px-2 py-1.5 text-center">
            <div className="text-ink font-bold">{themeFlips}</div>
            <div className="text-ink-3">{isAr ? "ثيم" : "Theme"}</div>
          </div>
          <div className="rounded-lg bg-elevated/55 px-2 py-1.5 text-center">
            <div className="text-ink font-bold">{paletteOpens}</div>
            <div className="text-ink-3">⌘K</div>
          </div>
        </div>

        <p className="text-[11px] leading-snug text-ink-2">{quip}</p>
      </div>

      <FloatingToast open={summaryOpen}>
        <span className="text-terracotta" aria-hidden="true">◎</span>
        <span>{verdict}</span>
      </FloatingToast>
    </>
  );
}
