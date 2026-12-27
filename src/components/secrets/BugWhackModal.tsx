"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Bug, Check, Copy, RotateCcw, Sparkles, Volume2, VolumeX, X } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { copyToClipboard } from "@/lib/clipboard";
import { getBugHighScore, playBeep, playPop, saveBugHighScore } from "@/lib/secrets";

interface BugWhackModalProps {
  onClose: () => void;
}

const GAME_SECONDS = 15;
const GRID_SIZE = 9;
const COUPON_CODE = "SLEEP-EARLY-100";

export function BugWhackModal({ onClose }: BugWhackModalProps) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const dialogRef = useRef<HTMLDivElement>(null);

  const [entered, setEntered] = useState(false);
  const [closing, setClosing] = useState(false);
  const [phase, setPhase] = useState<"ready" | "playing" | "done">("ready");
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_SECONDS);
  const [activeCell, setActiveCell] = useState<number | null>(null);
  const [isGolden, setIsGolden] = useState(false);
  const [popFlash, setPopFlash] = useState<{
    id: number;
    idx: number;
    label: string;
    golden: boolean;
  } | null>(null);
  const [scoreBump, setScoreBump] = useState(false);
  const [highScore, setHighScore] = useState(() => getBugHighScore());
  const [muted, setMuted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [callout, setCallout] = useState<string | null>(null);

  const closingRef = useRef(false);
  const closeTimerRef = useRef<number | null>(null);
  const flashTimerRef = useRef<number | null>(null);
  const bumpTimerRef = useRef<number | null>(null);
  const hitSeqRef = useRef(0);

  useFocusTrap(dialogRef, true);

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
      if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
      if (bumpTimerRef.current !== null) window.clearTimeout(bumpTimerRef.current);
    };
  }, []);

  const safeClose = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    setClosing(true);
    setEntered(false);
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      onClose();
    }, 240);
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

  useEffect(() => {
    if (phase !== "playing") return;

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setPhase("done");
          setActiveCell(null);
          setIsGolden(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [phase]);

  const spawnTier = timeLeft > 10 ? 1 : timeLeft > 5 ? 2 : 3;

  useEffect(() => {
    if (phase !== "playing") return;

    const intervalMs = spawnTier === 1 ? 850 : spawnTier === 2 ? 640 : 490;
    const spawn = () => {
      setActiveCell((prev) => {
        let next = Math.floor(Math.random() * GRID_SIZE);
        if (next === prev) next = (next + 1) % GRID_SIZE;
        return next;
      });
      setIsGolden(Math.random() < 0.18);
    };
    spawn();
    const id = window.setInterval(spawn, intervalMs);
    return () => window.clearInterval(id);
  }, [phase, spawnTier]);

  useEffect(() => {
    if (phase === "done") {
      saveBugHighScore(score);
    }
  }, [phase, score]);

  const startGame = () => {
    setScore(0);
    setCombo(0);
    setTimeLeft(GAME_SECONDS);
    setCallout(null);
    setPopFlash(null);
    setCopied(false);
    setIsGolden(false);
    setPhase("playing");
  };

  const hitCell = (idx: number) => {
    if (phase !== "playing") return;
    if (idx === activeCell) {
      const nextCombo = combo + 1;
      const mult = Math.min(1 + Math.floor(nextCombo / 3), 4);
      const pts = isGolden ? 5 : mult;
      const hitWasGolden = isGolden;

      setCombo(nextCombo);
      setScore((s) => {
        const nextScore = s + pts;
        if (nextScore > highScore) setHighScore(nextScore);
        return nextScore;
      });
      setActiveCell(null);
      setIsGolden(false);

      setScoreBump(true);
      if (bumpTimerRef.current !== null) window.clearTimeout(bumpTimerRef.current);
      bumpTimerRef.current = window.setTimeout(() => {
        setScoreBump(false);
        bumpTimerRef.current = null;
      }, 200);

      hitSeqRef.current += 1;
      setPopFlash({
        id: hitSeqRef.current,
        idx,
        label: `+${pts}`,
        golden: hitWasGolden,
      });
      if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
      flashTimerRef.current = window.setTimeout(() => {
        setPopFlash(null);
        flashTimerRef.current = null;
      }, 540);

      if (hitWasGolden) {
        playBeep(muted);
        setCallout(isAr ? "حشرة ذهبية! +5" : "Golden Bug! +5");
      } else {
        playPop(mult, muted);
        if (nextCombo === 3) setCallout(isAr ? "عاش! ×2" : "Nice! ×2");
        else if (nextCombo === 6) setCallout(isAr ? "حاسب! ×3" : "On fire! ×3");
        else if (nextCombo >= 9) setCallout(isAr ? "أسطورة السهر!" : "Night-owl legend!");
      }
    } else {
      setCombo(0);
      setCallout(isAr ? "راحت عليك…" : "Missed…");
    }
  };

  const handleCopyCoupon = async () => {
    const ok = await copyToClipboard(COUPON_CODE);
    if (!ok) return;
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const rankLabel =
    score >= 22
      ? isAr
        ? "أسطورة السهر · مهندس أول معتمد"
        : "Night-Owl Legend · Certified CTO"
      : score >= 12
      ? isAr
        ? "مُصلِح ليلي محترف"
        : "Midnight Bug Hunter"
      : score >= 5
      ? isAr
        ? "صائد أخطاء مبتدئ"
        : "Junior Squasher"
      : isAr
      ? "عميل متسرّع"
      : "Impatient Client";

  const timePct = Math.round((timeLeft / GAME_SECONDS) * 100);

  return (
    <div
      style={{
        opacity: entered && !closing ? 1 : 0,
        transition: "opacity 220ms ease",
      }}
      className="fixed inset-0 z-[110] flex items-center justify-center bg-umber/70 backdrop-blur-sm p-4"
      onClick={safeClose}
      role="dialog"
      aria-modal="true"
      aria-label={isAr ? "اضرب الحشرة" : "Bug Whack"}
    >
      <div
        ref={dialogRef}
        onClick={(e) => e.stopPropagation()}
        style={{
          transform:
            entered && !closing
              ? "translate3d(0, 0, 0) scale(1)"
              : "translate3d(0, 18px, 0) scale(0.96)",
          transition: "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className="w-full max-w-md rounded-2xl border border-hairline bg-page/98 p-6 shadow-2xl space-y-4"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-xl font-semibold text-ink">
              {isAr ? "اضرب الحشرة" : "Bug Whack"}
            </h2>
            <p
              style={{
                transform: scoreBump ? "scale(1.12)" : "scale(1)",
                transition: "transform 180ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
              className="origin-start font-mono text-[10px] uppercase tracking-[0.14em] text-terracotta inline-block"
            >
              {phase === "playing"
                ? `${timeLeft}s · ${isAr ? "النقاط" : "Score"}: ${score}`
                : isAr
                ? `أفضل نتيجة بالجلسة: ${highScore}`
                : `Session Best: ${highScore}`}
            </p>
          </div>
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

        {phase === "ready" && (
          <div className="bug-phase-enter py-6 text-center space-y-4">
            <p className="text-sm text-ink-2 leading-relaxed">
              {isAr
                ? "15 ثانية عشان تمسك أكبر عدد من الحشرات. كل 3 ضربات متتالية بتزود المضاعف — ولو شوفت حشرة ذهبية اضربها فوراً (+5)!"
                : "15 seconds to squash as many bugs as possible. Streaks multiply your score—and rare Golden Bugs grant +5!"}
            </p>
            <button
              type="button"
              onClick={startGame}
              className="inline-flex items-center gap-2 rounded-full bg-terracotta px-6 py-2.5 font-mono text-xs font-semibold text-[#FAF0DC] hover:opacity-90 transition-opacity cursor-pointer"
            >
              <Bug className="h-4 w-4" aria-hidden="true" />
              <span>{isAr ? "ابدأ الجولة" : "Start Round"}</span>
            </button>
          </div>
        )}

        {phase === "playing" && (
          <div className="bug-phase-enter space-y-3">
            {/* Timer Progress Bar */}
            <div className="h-1.5 w-full rounded-full bg-elevated overflow-hidden">
              <div
                style={{ width: `${timePct}%` }}
                className={`h-full rounded-full transition-[width,background-color] duration-700 ease-linear ${
                  timeLeft <= 4 ? "bg-[#B83227]" : "bg-terracotta"
                }`}
              />
            </div>

            <div className="h-5 text-center font-mono text-xs text-terracotta">
              {callout ??
                (combo > 0
                  ? isAr
                    ? `سلسلة ×${Math.min(1 + Math.floor(combo / 3), 4)}`
                    : `Combo ×${Math.min(1 + Math.floor(combo / 3), 4)}`
                  : "")}
            </div>

            <div className="grid grid-cols-3 gap-3">
              {Array.from({ length: GRID_SIZE }, (_, idx) => {
                const hasBug = activeCell === idx;
                const goldenNow = hasBug && isGolden;
                const flash = popFlash?.idx === idx ? popFlash : null;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => hitCell(idx)}
                    aria-label={hasBug ? (goldenNow ? "Golden Bug" : "Bug") : "Empty"}
                    className={`relative flex h-20 items-center justify-center rounded-xl border transition-[background-color,transform,border-color,box-shadow] duration-120 cursor-pointer active:scale-95 ${
                      goldenNow
                        ? "border-amber-500 bg-amber-400/20 text-amber-500 scale-[1.05] shadow-[0_0_20px_rgba(245,158,11,0.35)]"
                        : hasBug
                        ? "border-terracotta bg-terracotta/18 text-terracotta scale-[1.03]"
                        : "border-hairline bg-elevated/45 text-transparent hover:bg-elevated/80"
                    }`}
                  >
                    <span
                      style={{
                        transform: hasBug ? "scale(1)" : "scale(0.45)",
                        opacity: hasBug ? 1 : 0,
                        transition:
                          "transform 170ms cubic-bezier(0.22, 1, 0.36, 1), opacity 130ms ease",
                      }}
                      className="inline-flex items-center justify-center"
                    >
                      {goldenNow ? (
                        <Sparkles className="h-7 w-7 animate-pulse" aria-hidden="true" />
                      ) : (
                        <Bug className="h-7 w-7" aria-hidden="true" />
                      )}
                    </span>
                    {flash && (
                      <span
                        key={flash.id}
                        dir="ltr"
                        className={`bug-pop-float pointer-events-none absolute top-2 left-1/2 z-20 rounded-full border px-2 py-0.5 font-mono text-xs font-black shadow-md ${
                          flash.golden
                            ? "border-amber-500/60 bg-amber-50 text-amber-600"
                            : "border-terracotta/50 bg-page text-terracotta"
                        }`}
                      >
                        {flash.label}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {phase === "done" && (
          <div className="bug-phase-enter space-y-4">
            <div className="text-center rounded-xl border border-terracotta/25 bg-terracotta/8 px-3 py-2.5">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-3">
                {isAr ? "رتبتك" : "Your Rank"}
              </p>
              <p className="font-serif text-lg font-semibold text-terracotta">
                {rankLabel}
              </p>
            </div>

            <div className="rounded-xl border border-hairline bg-elevated/45 p-4 space-y-2 text-xs">
              <div className="flex justify-between text-ink-3">
                <span>1. {isAr ? "المطوّر (تعديل من وحدة المطوّرين)" : "The Dev (DevTools edit)"}</span>
                <span className="font-mono">9999</span>
              </div>
              <div className="flex justify-between font-semibold text-terracotta">
                <span>2. {isAr ? "أنت" : "You"}</span>
                <span className="font-mono">{score}</span>
              </div>
              <div className="flex justify-between text-ink-3">
                <span>3. {isAr ? "عميل متسرّع" : "Impatient Client"}</span>
                <span className="font-mono">2</span>
              </div>
            </div>

            <div className="rounded-xl border border-terracotta/30 bg-terracotta/8 p-3.5 flex items-center justify-between gap-2">
              <div className="space-y-0.5">
                <p className="font-mono text-[10px] text-ink-3">
                  {isAr
                    ? "خصم 100% على تطبيق مجاني أصلاً"
                    : "100% off an already free app"}
                </p>
                <code dir="ltr" className="font-mono text-xs font-bold text-terracotta">
                  {COUPON_CODE}
                </code>
              </div>
              <button
                type="button"
                onClick={handleCopyCoupon}
                className="rounded-lg border border-terracotta/30 px-2.5 py-1.5 text-terracotta hover:bg-terracotta/15 transition-colors cursor-pointer"
                aria-label="Copy coupon"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
            </div>

            <div className="flex justify-center">
              <button
                type="button"
                onClick={startGame}
                className="inline-flex items-center gap-2 rounded-full bg-terracotta px-5 py-2 font-mono text-xs text-[#FAF0DC] hover:opacity-90 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isAr ? "العب تاني" : "Play Again"}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
