"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Power,
  Radio,
  Volume2,
  VolumeX,
  Wifi,
  X,
} from "lucide-react";
import { FloatingToast } from "@/components/FloatingToast";
import { useLanguage } from "@/components/LanguageProvider";
import { playBeep, playStaticBurst, triggerDuskPulseSafe } from "@/lib/secrets";

interface SecretRadioWidgetProps {
  onClose: () => void;
}

interface RadioStation {
  freq: string;
  dialPct: number;
  strength: number;
  nameAr: string;
  nameEn: string;
  taglineAr: string;
  taglineEn: string;
  checkAr: string;
  checkEn: string;
}

const STATIONS: RadioStation[] = [
  {
    freq: "200.0 FM",
    dialPct: 16,
    strength: 5,
    nameAr: "نشرة السكون",
    nameEn: "All Clear Bulletin",
    taglineAr: "حالة مستقرة · صفر أخطاء",
    taglineEn: "Status green · zero errors",
    checkAr: "الإشارة صافية 100% — كل الخدمات المحلية مستقرة.",
    checkEn: "Signal 100% clear — all local systems nominal.",
  },
  {
    freq: "403.5 FM",
    dialPct: 52,
    strength: 3,
    nameAr: "إشارة مشفّرة",
    nameEn: "Encrypted Beacon",
    taglineAr: "وصول مقيّد · قناة داخلية",
    taglineEn: "Restricted · internal beacon",
    checkAr: "تم رصد إشارة مشفّرة… محتواها سري ومحدود الوصول.",
    checkEn: "Encrypted beacon detected… access remains restricted.",
  },
  {
    freq: "404.0 FM",
    dialPct: 84,
    strength: 2,
    nameAr: "إذاعة السهرانين",
    nameEn: "Late-Night Signal",
    taglineAr: "تردد مفقود · تشويش أثيري خفيف",
    taglineEn: "Frequency not found · light static",
    checkAr: "التردد 404.0 غير مسجّل… لكنه يبث محلياً من جهازك فقط.",
    checkEn: "404.0 is unregistered… broadcasting locally from your tab.",
  },
];

export function SecretRadioWidget({ onClose }: SecretRadioWidgetProps) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";

  const [entered, setEntered] = useState(false);
  const [closing, setClosing] = useState(false);
  const [stationIdx, setStationIdx] = useState(2); // starts on 404.0 FM
  const [powered, setPowered] = useState(false);
  const [muted, setMuted] = useState(false);
  const [tuning, setTuning] = useState(false);
  const [toastOpen, setToastOpen] = useState(false);
  const [toastText, setToastText] = useState("");

  const closingRef = useRef(false);
  const closeTimerRef = useRef<number | null>(null);
  const tuneTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const staticTimerRef = useRef<number | null>(null);

  const station = STATIONS[stationIdx];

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
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
      if (tuneTimerRef.current !== null) window.clearTimeout(tuneTimerRef.current);
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      if (staticTimerRef.current !== null) window.clearInterval(staticTimerRef.current);
    };
  }, []);

  const stopStaticPulse = () => {
    if (staticTimerRef.current !== null) {
      window.clearInterval(staticTimerRef.current);
      staticTimerRef.current = null;
    }
  };

  const safeClose = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    stopStaticPulse();
    setPowered(false);
    setToastOpen(false);
    setClosing(true);
    setEntered(false);
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      onClose();
    }, 300);
  }, [onClose]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        safeClose();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [safeClose]);

  const togglePower = () => {
    if (powered) {
      stopStaticPulse();
      setPowered(false);
      return;
    }
    triggerDuskPulseSafe(3000);
    playStaticBurst(260, muted);
    setPowered(true);
    // Occasional gentle radio static burst (no music or chords)
    staticTimerRef.current = window.setInterval(() => {
      playStaticBurst(95, muted);
    }, 3600);
  };

  const tuneStation = (dir: -1 | 1) => {
    const next = (stationIdx + dir + STATIONS.length) % STATIONS.length;
    setStationIdx(next);
    setTuning(true);
    playStaticBurst(220, muted);
    if (tuneTimerRef.current !== null) window.clearTimeout(tuneTimerRef.current);
    tuneTimerRef.current = window.setTimeout(() => {
      setTuning(false);
      tuneTimerRef.current = null;
    }, 280);
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    if (next) stopStaticPulse();
    else if (powered) {
      staticTimerRef.current = window.setInterval(() => {
        playStaticBurst(95, false);
      }, 3600);
    }
  };

  const checkSignal = () => {
    playBeep(muted);
    setToastText(isAr ? station.checkAr : station.checkEn);
    setToastOpen(true);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastOpen(false);
      toastTimerRef.current = null;
    }, 2600);
  };

  return (
    <>
      <div
        role="region"
        aria-label={station.freq}
        style={{
          transform:
            entered && !closing
              ? "translate3d(0, 0, 0)"
              : "translate3d(0, calc(100% + 2.5rem), 0)",
          opacity: entered && !closing ? 1 : 0,
          transition: closing
            ? "transform 280ms cubic-bezier(0.4, 0, 1, 1), opacity 240ms ease"
            : "transform 380ms cubic-bezier(0.22, 1, 0.36, 1), opacity 280ms ease",
        }}
        className={`fixed bottom-5 end-5 z-[75] w-80 max-w-[calc(100vw-2.5rem)] rounded-2xl border border-terracotta/40 bg-page/96 backdrop-blur-md p-4 shadow-2xl space-y-3 will-change-transform motion-reduce:transition-none ${
          entered && !closing ? "" : "pointer-events-none"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-terracotta">
            <Radio className={`h-4 w-4 shrink-0 ${powered ? "animate-pulse" : ""}`} aria-hidden="true" />
            <span dir="ltr" className="font-mono text-xs font-bold tracking-[0.08em]">
              {station.freq}
            </span>
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                powered ? "bg-emerald-500 animate-pulse" : "bg-ink-3/40"
              }`}
              aria-hidden="true"
            />
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? "Unmute" : "Mute"}
              className="rounded-md p-1 text-ink-3 hover:text-ink cursor-pointer"
            >
              {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={safeClose}
              aria-label={isAr ? "إغلاق" : "Close"}
              className="rounded-md p-1 text-ink-3 hover:text-ink cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Classic Frequency Dial & Signal Bars */}
        <div className="rounded-xl border border-hairline bg-elevated/55 px-3 py-2.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div
              className="transition-[opacity,transform] duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                opacity: tuning ? 0.25 : 1,
                transform: tuning ? "translate3d(0, 3px, 0)" : "translate3d(0, 0, 0)",
              }}
            >
              <p className="text-xs font-semibold text-ink">
                {isAr ? station.nameAr : station.nameEn}
              </p>
              <p className="font-mono text-[10px] text-ink-3">
                {tuning
                  ? isAr
                    ? "جاري التقاط الإشارة…"
                    : "Scanning…"
                  : powered
                  ? isAr
                    ? station.taglineAr
                    : station.taglineEn
                  : isAr
                  ? "الجهاز مغلق"
                  : "Receiver off"}
              </p>
            </div>

            {/* Signal Strength Bars */}
            <div className="flex items-end gap-0.5 h-5" aria-label="Signal strength">
              {[1, 2, 3, 4, 5].map((bar) => (
                <span
                  key={bar}
                  style={{
                    height: `${bar * 20}%`,
                    transform: powered && bar <= station.strength ? "scaleY(1)" : "scaleY(0.35)",
                  }}
                  className={`w-1 origin-bottom rounded-full transition-[background-color,transform,opacity] duration-[320ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    powered && bar <= station.strength
                      ? "bg-terracotta opacity-100"
                      : "bg-ink-3/30 opacity-50"
                  }`}
                />
              ))}
            </div>
          </div>

          <div dir="ltr" className="relative pt-1">
            <div className="h-1.5 w-full rounded-full bg-ink/10 relative overflow-hidden">
              <div className="absolute inset-0 flex items-center justify-between px-2">
                {Array.from({ length: 13 }).map((_, i) => (
                  <span
                    key={i}
                    className={`w-px ${i % 4 === 0 ? "h-full bg-ink-3/50" : "h-1/2 bg-ink-3/25"}`}
                  />
                ))}
              </div>
              <span
                style={{ left: `${station.dialPct}%` }}
                className="absolute top-0 bottom-0 w-1 -translate-x-1/2 rounded-full bg-terracotta transition-[left] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] shadow-[0_0_8px_rgba(220,107,65,0.65)]"
              />
            </div>
            <div className="mt-1 flex justify-between font-mono text-[9px] text-ink-3">
              <span>200.0</span>
              <span>403.5</span>
              <span>404.0</span>
            </div>
          </div>
        </div>

        {/* Controls (arrows match physical LTR frequency dial: right = higher freq, left = lower freq) */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => tuneStation(isAr ? 1 : -1)}
            aria-label={isAr ? "تردد أعلى" : "Lower frequency"}
            className="rounded-lg border border-hairline p-1.5 text-ink-2 hover:text-terracotta hover:border-terracotta/40 transition-colors cursor-pointer"
          >
            {isAr ? (
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={togglePower}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-terracotta px-3 py-1.5 font-mono text-[10px] font-semibold text-[#FAF0DC] hover:opacity-90 transition-[opacity,background-color] duration-200 cursor-pointer"
          >
            <Power className="h-3 w-3" aria-hidden="true" />
            <span>{powered ? (isAr ? "إيقاف البث" : "Power Off") : (isAr ? "تشغيل الراديو" : "Power On")}</span>
          </button>
          <button
            type="button"
            onClick={() => tuneStation(isAr ? -1 : 1)}
            aria-label={isAr ? "تردد أقل" : "Higher frequency"}
            className="rounded-lg border border-hairline p-1.5 text-ink-2 hover:text-terracotta hover:border-terracotta/40 transition-colors cursor-pointer"
          >
            {isAr ? (
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={checkSignal}
            className="inline-flex items-center gap-1 rounded-lg border border-hairline px-2.5 py-1.5 font-mono text-[10px] text-ink-2 hover:text-ink transition-colors cursor-pointer whitespace-nowrap"
          >
            <Wifi className="h-3 w-3" aria-hidden="true" />
            <span>{isAr ? "فحص الإشارة" : "Ping"}</span>
          </button>
        </div>
      </div>

      <FloatingToast open={toastOpen}>
        <span className="text-terracotta" aria-hidden="true">◎</span>
        <span>{toastText}</span>
      </FloatingToast>
    </>
  );
}
