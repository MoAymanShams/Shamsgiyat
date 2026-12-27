"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { AlertTriangle, RotateCcw, ShieldAlert, Volume2, VolumeX, X } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { isMotionReduced, playBeep, playBoing, playStaticBurst } from "@/lib/secrets";
import { triggerSunrise, triggerTotalEclipse } from "@/lib/solar";

interface DontPressModalProps {
  onClose: () => void;
}

const PATIENCE_LEVELS = [100, 68, 36, 12, 0];

export function DontPressModal({ onClose }: DontPressModalProps) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const dialogRef = useRef<HTMLDivElement>(null);
  const arenaRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  const [entered, setEntered] = useState(false);
  const [closing, setClosing] = useState(false);
  const [stage, setStage] = useState(0); // 0..4
  const [dodgesLeft, setDodgesLeft] = useState(4);
  const [fakeoutTriggered, setFakeoutTriggered] = useState(false);
  const [fakeRestoreUsed, setFakeRestoreUsed] = useState(false);
  const [btnOffset, setBtnOffset] = useState({ x: 0, y: 0 });
  const [muted, setMuted] = useState(false);
  const [recovering, setRecovering] = useState(false);
  const [recoveryPct, setRecoveryPct] = useState(0);
  const [recoveryNote, setRecoveryNote] = useState<string | null>(null);

  const timersRef = useRef<number[]>([]);
  const recoveryIntervalRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const tiltedRef = useRef<HTMLElement[]>([]);

  useFocusTrap(dialogRef, true);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  }, []);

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

  const restorePage = useCallback(() => {
    if (tiltedRef.current.length > 0) {
      gsap.killTweensOf(tiltedRef.current);
      gsap.to(tiltedRef.current, {
        rotation: 0,
        y: 0,
        duration: isMotionReduced() ? 0 : 0.5,
        ease: "power3.out",
        clearProps: "transform",
      });
      tiltedRef.current = [];
    }
    if (dialogRef.current) {
      gsap.killTweensOf(dialogRef.current);
      gsap.set(dialogRef.current, { clearProps: "transform" });
    }
  }, []);

  const safeClose = useCallback(() => {
    if (closing) return;
    clearTimers();
    if (recoveryIntervalRef.current !== null) {
      window.clearInterval(recoveryIntervalRef.current);
      recoveryIntervalRef.current = null;
    }
    restorePage();
    setClosing(true);
    setEntered(false);
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      onClose();
    }, 240);
  }, [clearTimers, closing, onClose, restorePage]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        safeClose();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
      clearTimers();
      if (recoveryIntervalRef.current !== null) window.clearInterval(recoveryIntervalRef.current);
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
      if (tiltedRef.current.length > 0) {
        gsap.killTweensOf(tiltedRef.current);
        gsap.set(tiltedRef.current, { clearProps: "transform" });
        tiltedRef.current = [];
      }
    };
  }, [clearTimers, safeClose]);

  const tiltPage = (multiplier = 1) => {
    if (isMotionReduced()) return;
    const targets = Array.from(
      document.querySelectorAll<HTMLElement>("main section, footer")
    ).slice(0, 8);
    if (targets.length === 0) return;
    tiltedRef.current = targets;
    targets.forEach((el, i) => {
      const deg = (i % 2 === 0 ? 1 : -1) * (2.2 + (i % 3) * 1.1) * multiplier;
      gsap.to(el, {
        rotation: deg,
        y: 8,
        duration: 0.65,
        ease: "power2.out",
      });
    });
  };

  const jumpAway = (e?: React.MouseEvent<HTMLButtonElement>) => {
    const arena = arenaRef.current?.getBoundingClientRect();
    const btn = btnRef.current?.getBoundingClientRect();
    const maxX = arena && btn ? Math.max(40, (arena.width - btn.width) / 2 - 8) : 95;
    const maxY = arena && btn ? Math.max(24, (arena.height - btn.height) / 2 - 6) : 34;

    if (e && arena) {
      const relX = e.clientX - (arena.left + arena.width / 2);
      const relY = e.clientY - (arena.top + arena.height / 2);
      const targetX = relX > 0 ? -maxX * (0.55 + Math.random() * 0.45) : maxX * (0.55 + Math.random() * 0.45);
      const targetY = relY > 0 ? -maxY * (0.5 + Math.random() * 0.5) : maxY * (0.5 + Math.random() * 0.5);
      setBtnOffset({ x: Math.round(targetX), y: Math.round(targetY) });
    } else {
      setBtnOffset({
        x: Math.round((Math.random() > 0.5 ? 1 : -1) * maxX * 0.8),
        y: Math.round((Math.random() - 0.5) * maxY * 1.5),
      });
    }
  };

  const handleDodgeHover = (e?: React.MouseEvent<HTMLButtonElement>) => {
    if (stage !== 1 || recovering) return;

    // Normal dodges
    if (dodgesLeft > 0) {
      playBoing(muted);
      setDodgesLeft((prev) => prev - 1);
      jumpAway(e);
      return;
    }

    // THE TROLL: after pretending to be tired once, jump away laughing for 2 more!
    if (!fakeoutTriggered) {
      setFakeoutTriggered(true);
      setDodgesLeft(2);
      playBoing(muted);
      jumpAway(e);
    }
  };

  const handleFakeRestore = () => {
    if (fakeRestoreUsed) return;
    setFakeRestoreUsed(true);
    playBoing(muted);
    tiltPage(-1.35);
    if (!isMotionReduced() && dialogRef.current) {
      gsap.fromTo(
        dialogRef.current,
        { rotation: -2.5 },
        { rotation: 0, duration: 0.5, ease: "elastic.out(1, 0.3)" }
      );
    }
  };

  const startStutteringRecovery = () => {
    setStage(4);
    setRecovering(true);
    setRecoveryPct(0);
    setRecoveryNote(isAr ? "جاري إعادة ضبط الواقع…" : "Recalibrating reality…");
    playStaticBurst(200, muted);

    let pct = 0;
    let trolled = false;

    const tick = () => {
      if (!trolled) {
        pct = Math.min(97, pct + 14);
        setRecoveryPct(pct);
        if (pct >= 97) {
          trolled = true;
          playBoing(muted);
          setRecoveryNote(
            isAr ? "أوبس… تعثّرنا عند 97%. هنعيد من الأول!" : "Oops… tripped at 97%. Starting over!"
          );
          schedule(() => {
            setRecoveryPct(12);
            pct = 12;
            triggerTotalEclipse();
            playStaticBurst(260, muted);
            schedule(() => {
              setRecoveryNote(
                isAr ? "بهزّر معاك… دلوقتي بجد!" : "Just kidding… for real this time!"
              );
              recoveryIntervalRef.current = window.setInterval(() => {
                pct = Math.min(100, pct + 6);
                setRecoveryPct(pct);
                if (pct >= 100) {
                  if (recoveryIntervalRef.current !== null) {
                    window.clearInterval(recoveryIntervalRef.current);
                    recoveryIntervalRef.current = null;
                  }
                  restorePage();
                  triggerSunrise();
                  console.info(
                    "%c☀ TOP SECRET%c — File sealed. Never trust a red button.",
                    "color:#B83227;font-weight:700;",
                    "color:#7A4C3C;"
                  );
                  schedule(safeClose, 380);
                }
              }, 85);
            }, 650);
          }, 900);
        } else {
          schedule(tick, 140);
        }
      }
    };

    schedule(tick, 140);
  };

  const handlePress = () => {
    if (recovering) return;

    if (stage === 0) {
      setStage(1);
      if (!isMotionReduced() && dialogRef.current) {
        gsap.fromTo(
          dialogRef.current,
          { x: -12 },
          { x: 0, duration: 0.42, ease: "elastic.out(1, 0.28)" }
        );
      }
      playBoing(muted);
      return;
    }

    if (stage === 1) {
      if (dodgesLeft > 0 || !fakeoutTriggered) {
        handleDodgeHover();
        return;
      }
      setBtnOffset({ x: 0, y: 0 });
      setStage(2);
      tiltPage(1);
      playStaticBurst(180, muted);
      return;
    }

    if (stage === 2) {
      setStage(3);
      playBeep(muted);
      return;
    }

    if (stage === 3) {
      startStutteringRecovery();
    }
  };

  const patience = PATIENCE_LEVELS[Math.min(stage, 4)];
  const borderColor =
    stage === 0
      ? "border-terracotta/40"
      : stage === 1
      ? "border-[#D95B26]/55"
      : stage === 2
      ? "border-[#C83E2B]/70"
      : "border-[#B83227]/85 shadow-[0_0_50px_rgba(184,50,39,0.28)]";

  const stage1Msg = fakeoutTriggered
    ? dodgesLeft > 0
      ? isAr
        ? `صدّقت؟! ما كنتش تعبان ولا حاجة! (${dodgesLeft} كمان)`
        : `Ha! You believed me?! (${dodgesLeft} more)`
      : isAr
      ? "المرة دي بجد… اتفضل اضغط لو لسه واثق فيّ."
      : "For real this time… go ahead, if you still trust me."
    : dodgesLeft === 4
    ? isAr
      ? "ده مكتوب عليه ممنوع، مش زرار ترحيب!"
      : "That clearly said do not press—it's not a welcome button!"
    : dodgesLeft > 0
    ? isAr
      ? `مش هسيبك تلحقه بسهولة! (${dodgesLeft} محاولات)`
      : `Not letting you hit it that easily! (${dodgesLeft} left)`
    : isAr
    ? "تمام… تعبت من الجري وراك. دوس بقى وشوف هيحصل إيه."
    : "Okay, I'm out of breath. Go ahead and see what happens.";

  const stage1Btn = fakeoutTriggered
    ? dodgesLeft > 0
      ? isAr
        ? "لسه مش هتقدر!"
        : "Still Nope!"
      : isAr
      ? "خلاص بقى… اتفضل"
      : "Alright… Go Ahead"
    : dodgesLeft === 4
    ? isAr
      ? "ممنوع برضه"
      : "Still No"
    : dodgesLeft > 0
    ? isAr
      ? "امسكني"
      : "Catch Me"
    : isAr
    ? "خلاص، استسلمت"
    : "Okay, Fine";

  const copy = [
    {
      title: isAr ? "ممنوع الضغط نهائياً" : "DO NOT PRESS",
      msg: isAr
        ? "ملف مصنّف سري للغاية. أي ضغطة هنا على مسؤوليتك الشخصية."
        : "Classified. Any press beyond this point is strictly on you.",
      btn: isAr ? "ممنوع الضغط" : "Do Not Press",
    },
    {
      title: fakeoutTriggered && dodgesLeft > 0 ? (isAr ? "خدعة!" : "PSYCHE!") : isAr ? "يا أستاذ…" : "Excuse Me…",
      msg: stage1Msg,
      btn: stage1Btn,
    },
    {
      title: fakeRestoreUsed ? (isAr ? "أوبس…" : "Oops…") : isAr ? "مبروك!" : "Congratulations!",
      msg: fakeRestoreUsed
        ? isAr
          ? "الزرار الأخضر ده كان مقلب — زوّد الميلان عكس الاتجاه! جرّب الأحمر بقى."
          : "That green button was a trap—it tilted things the other way! Try the red one."
        : isAr
        ? "وقّعت الصفحة كلها من مكانها! تحب ترجّعها؟"
        : "You knocked the entire website crooked. Want to fix it?",
      btn: isAr ? "إياك تضغط ده" : "Don't Press This",
    },
    {
      title: isAr ? "زرار الاستعادة المضمون" : "Totally Safe Undo",
      msg: isAr
        ? "صبر الصفحة وصل لآخره… بس المرة دي واثق إن الزرار ده هيصلّح كل حاجة."
        : "Page patience is critically low… surely this button fixes everything.",
      btn: isAr ? "رجّع كل حاجة (مضمون)" : "Restore (100% Safe)",
    },
    {
      title: isAr ? "إعادة تأهيل الصفحة" : "Emergency Solar Reset",
      msg: isAr
        ? "تم استدعاء الكسوف لإعادة ضبط الواقع… خليك ثابت."
        : "Summoning an eclipse to recalibrate reality… hold tight.",
      btn: isAr ? "جاري الاستعادة…" : "Recovering…",
    },
  ][Math.min(stage, 4)];

  return (
    <div
      style={{
        opacity: entered && !closing ? 1 : 0,
        transition: "opacity 220ms ease",
      }}
      className="fixed inset-0 z-[110] flex items-center justify-center bg-umber/72 backdrop-blur-sm p-4"
      onClick={safeClose}
      role="dialog"
      aria-modal="true"
      aria-label={isAr ? "ملف سري للغاية" : "Top Secret"}
    >
      <div
        ref={dialogRef}
        onClick={(e) => e.stopPropagation()}
        style={{
          transform:
            entered && !closing
              ? "translate3d(0, 0, 0) scale(1)"
              : "translate3d(0, 18px, 0) scale(0.96)",
          transition:
            "transform 300ms cubic-bezier(0.22, 1, 0.36, 1), border-color 300ms ease, box-shadow 300ms ease",
        }}
        className={`relative w-full max-w-md rounded-2xl border bg-page/98 p-6 sm:p-8 text-center shadow-2xl space-y-5 ${borderColor}`}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] ${
              stage >= 2
                ? "border-[#B83227]/45 bg-[#B83227]/12 text-[#B83227]"
                : "border-terracotta/35 bg-terracotta/10 text-terracotta"
            }`}
          >
            {stage >= 2 ? (
              <ShieldAlert className="h-3 w-3" aria-hidden="true" />
            ) : (
              <AlertTriangle className="h-3 w-3" aria-hidden="true" />
            )}
            <span>TOP SECRET · {stage + 1}/5</span>
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-label={muted ? "Unmute" : "Mute"}
              className="rounded-lg border border-hairline p-1.5 text-ink-3 hover:text-ink cursor-pointer"
            >
              {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={safeClose}
              aria-label={isAr ? "إغلاق" : "Close"}
              className="rounded-lg border border-hairline p-1.5 text-ink-3 hover:text-ink cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Patience Meter */}
        <div className="space-y-1.5 text-start">
          <div className="flex items-center justify-between font-mono text-[10px] text-ink-3">
            <span>{isAr ? "مستوى صبر الصفحة" : "Page Patience"}</span>
            <span className={patience <= 36 ? "text-[#B83227] font-bold" : "text-terracotta"}>
              {patience}%
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-elevated overflow-hidden">
            <div
              style={{ width: `${patience}%` }}
              className={`h-full rounded-full transition-[width,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                patience > 60
                  ? "bg-terracotta"
                  : patience > 25
                  ? "bg-[#D95B26]"
                  : "bg-[#B83227]"
              }`}
            />
          </div>
        </div>

        {/* Copy */}
        <div className="space-y-2 py-1">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-ink">
            {copy.title}
          </h2>
          <p className="text-sm leading-relaxed text-ink-2">{copy.msg}</p>
        </div>

        {/* Button Arena or Stuttering Recovery Bar */}
        {recovering ? (
          <div className="py-5 space-y-2.5">
            <div className="h-2.5 w-full rounded-full bg-elevated overflow-hidden">
              <div
                style={{ width: `${recoveryPct}%` }}
                className="h-full rounded-full bg-gradient-to-r from-[#B83227] via-terracotta to-[#F4C7A1] transition-[width] duration-150"
              />
            </div>
            <p className="font-mono text-[11px] text-terracotta">
              {recoveryNote} {recoveryPct}%
            </p>
          </div>
        ) : stage === 2 ? (
          <div className="flex flex-wrap items-center justify-center gap-3 py-4">
            {!fakeRestoreUsed && (
              <button
                type="button"
                onClick={handleFakeRestore}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 hover:bg-emerald-800 px-5 py-2.5 font-mono text-xs font-bold text-[#FAF0DC] shadow-md transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isAr ? "رجّع الصفحة" : "Fix Page"}</span>
              </button>
            )}
            <button
              type="button"
              onClick={handlePress}
              className="inline-flex items-center gap-2 rounded-full bg-[#B83227] hover:bg-[#9D271E] px-5 py-2.5 font-mono text-xs font-bold text-[#FAF0DC] shadow-lg transition-colors cursor-pointer"
            >
              <span>{copy.btn}</span>
            </button>
          </div>
        ) : (
          <div ref={arenaRef} className="relative flex h-28 items-center justify-center">
            <button
              ref={btnRef}
              type="button"
              onMouseEnter={handleDodgeHover}
              onClick={handlePress}
              style={{
                transform: `translate3d(${btnOffset.x}px, ${btnOffset.y}px, 0)`,
              }}
              className={`inline-flex items-center gap-2 rounded-full px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#FAF0DC] shadow-lg transition-[transform,background-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer bg-[#B83227] hover:bg-[#9D271E] active:scale-95 ${
                stage === 3 ? "animate-pulse" : ""
              }`}
            >
              {stage >= 3 && <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
              <span>{copy.btn}</span>
            </button>
          </div>
        )}

        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-3">
          {isAr ? "اضغط Esc للإلغاء والعودة فوراً" : "Press Esc to abort & restore immediately"}
        </p>
      </div>
    </div>
  );
}
