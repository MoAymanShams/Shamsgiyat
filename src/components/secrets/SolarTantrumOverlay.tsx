"use client";

import { useEffect, useState } from "react";
import { FloatingToast } from "@/components/FloatingToast";
import { useLanguage } from "@/components/LanguageProvider";
import { bumpTantrumCount, isMotionReduced } from "@/lib/secrets";
import { triggerSolarStorm } from "@/lib/solar";

interface SolarTantrumOverlayProps {
  onClose: () => void;
}

interface TantrumTrack {
  stepsAr: [string, string, string];
  stepsEn: [string, string, string];
  gradient: string;
  aura: string;
  rotate: number;
  glassesTilt: number;
  glassesDrop: boolean;
  scale: number;
  mouth: "frown" | "flat" | "smirk" | "open" | "wavy" | "sleep";
  scrollTour?: boolean;
}

const TANTRUM_TRACKS: TantrumTrack[] = [
  {
    stepsAr: [
      "يا عم في 4 تطبيقات تحت، سايبهم وبتنقر عليا؟",
      "الماوس ده مجاني ولا إنت جايبه من الشغل؟",
      "خلاص… خد الجولة السياحية دي وروق.",
    ],
    stepsEn: [
      "There are 4 apps below and you're poking me?",
      "Is that mouse free or from work?",
      "Fine… enjoy the forced tour.",
    ],
    gradient: "from-[#FFE8C8] via-[#F4C7A1] to-[#DC6B41]",
    aura: "rgba(220,107,65,0.38)",
    rotate: 0,
    glassesTilt: 0,
    glassesDrop: true,
    scale: 1,
    mouth: "frown",
    scrollTour: true,
  },
  {
    stepsAr: [
      "تاني؟ أنا مش هتحرك المرة دي.",
      "بجد بقى… مش وراك حاجة أهم؟",
      "طيب، خليكي قاعدة أتفرّج عليك.",
    ],
    stepsEn: [
      "Again? I'm not moving this time.",
      "Seriously… nothing better to do?",
      "Fine, I'll just sit here and watch.",
    ],
    gradient: "from-[#F7D7B5] via-[#EFA97E] to-[#C85A34]",
    aura: "rgba(220,107,65,0.34)",
    rotate: 0,
    glassesTilt: 0,
    glassesDrop: true,
    scale: 1,
    mouth: "flat",
  },
  {
    stepsAr: [
      "إنت فاضي للدرجة دي ولا بتختبر صبري؟",
      "على فكرة أنا شمس، مش جرس باب!",
      "لو نقرت تاني هبدّللك الثيم غسق للأبد.",
    ],
    stepsEn: [
      "Do you have free time or just testing my patience?",
      "I'm the sun, not a doorbell!",
      "One more poke and it's permanent dusk.",
    ],
    gradient: "from-[#F4C7A1] via-[#DC6B41] to-[#A63D1F]",
    aura: "rgba(200,86,46,0.38)",
    rotate: -12,
    glassesTilt: 10,
    glassesDrop: true,
    scale: 1.06,
    mouth: "smirk",
  },
  {
    stepsAr: [
      "خلاص… احمريت من الغيظ ومنك!",
      "حرارتي طلعت 6000 درجة بسببك!",
      "ابعد الماوس قبل ما تتحمص.",
    ],
    stepsEn: [
      "Great… now I'm literally blushing with rage.",
      "My core temp just hit 6,000° because of you!",
      "Step away before you toast your cursor.",
    ],
    gradient: "from-[#FFB199] via-[#E04F35] to-[#9E1F1A]",
    aura: "rgba(184,50,39,0.44)",
    rotate: 6,
    glassesTilt: -8,
    glassesDrop: true,
    scale: 1.14,
    mouth: "open",
  },
  {
    stepsAr: [
      "تصبح على خير… أنا داخلة أنام.",
      "لو احتجتني، صحّيني الفجر.",
      "كمّل نقر في الهوا لوحدك.",
    ],
    stepsEn: [
      "Goodnight… I'm clocking out.",
      "If you need me, wake me at dawn.",
      "Go ahead, poke the empty sky.",
    ],
    gradient: "from-[#D8B498] via-[#9C6850] to-[#4A2B20]",
    aura: "rgba(110,46,29,0.32)",
    rotate: -6,
    glassesTilt: 0,
    glassesDrop: false,
    scale: 0.9,
    mouth: "sleep",
  },
  {
    stepsAr: [
      "آخ راسي… بطّل تدورني بقى!",
      "الأرض هي اللي بتلف، مش أنا!",
      "استنى لما الدوخة تفك.",
    ],
    stepsEn: [
      "Whoa… stop spinning me around!",
      "Earth is the one that orbits, not me!",
      "Hold on while I catch my balance.",
    ],
    gradient: "from-[#FFE5B4] via-[#F29F58] to-[#C84B31]",
    aura: "rgba(242,159,88,0.4)",
    rotate: 360,
    glassesTilt: -14,
    glassesDrop: true,
    scale: 1.02,
    mouth: "wavy",
  },
  {
    stepsAr: [
      "بصراحة… بدأت أرتاحلك شوية.",
      "قليلين اللي بيكتشفوا إني برد أصلاً.",
      "بس كفاية برضه، روح افتح تطبيق.",
    ],
    stepsEn: [
      "Honestly… you're kinda growing on me.",
      "Not many visitors discover I talk back.",
      "Still—go try an app already.",
    ],
    gradient: "from-[#FFF1D0] via-[#F4C7A1] to-[#DC6B41]",
    aura: "rgba(244,199,161,0.42)",
    rotate: 4,
    glassesTilt: 0,
    glassesDrop: true,
    scale: 1.05,
    mouth: "smirk",
  },
  {
    stepsAr: [
      "مبروك! إنت رسمياً كسبت ضد الشمس.",
      "الوسام ده مش بنوزّعه على أي حد.",
      "خُد بالك من نفسك بقى وقوم اشرب شاي!",
    ],
    stepsEn: [
      "Congrats! You officially outlasted the sun.",
      "We don't hand this badge out to just anyone.",
      "Now take a break and go make some tea!",
    ],
    gradient: "from-[#FFF9E6] via-[#F8D477] to-[#D9822B]",
    aura: "rgba(248,212,119,0.52)",
    rotate: 0,
    glassesTilt: 0,
    glassesDrop: true,
    scale: 1.18,
    mouth: "smirk",
  },
];

export function SolarTantrumOverlay({ onClose }: SolarTantrumOverlayProps) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const [entered, setEntered] = useState(false);
  const [toastOpen, setToastOpen] = useState(false);
  const [glassesOn, setGlassesOn] = useState(false);
  const [step, setStep] = useState(0);
  const [count] = useState(() => bumpTantrumCount());

  const track = TANTRUM_TRACKS[(count - 1) % TANTRUM_TRACKS.length];

  useEffect(() => {
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setEntered(true);
        setToastOpen(true);
      });
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, []);

  useEffect(() => {
    triggerSolarStorm();
    const timers: number[] = [];

    if (track.glassesDrop) {
      timers.push(window.setTimeout(() => setGlassesOn(true), 220));
    }

    timers.push(window.setTimeout(() => setStep(1), 1750));
    timers.push(window.setTimeout(() => setStep(2), 3500));

    if (track.scrollTour) {
      timers.push(
        window.setTimeout(() => {
          if (!isMotionReduced()) {
            if (window.__shamsLenis) {
              window.__shamsLenis.scrollTo("bottom", { duration: 1.4 });
            } else {
              window.scrollTo({
                top: document.body.scrollHeight,
                behavior: "smooth",
              });
            }
          }
        }, 3650)
      );
      timers.push(
        window.setTimeout(() => {
          if (!isMotionReduced()) {
            if (window.__shamsLenis) {
              window.__shamsLenis.scrollTo(0, { duration: 1.15 });
            } else {
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }
        }, 5250)
      );
    }

    const endMs = track.scrollTour ? 6350 : 5400;
    timers.push(
      window.setTimeout(() => {
        setToastOpen(false);
        setEntered(false);
      }, endMs)
    );
    timers.push(window.setTimeout(onClose, endMs + 380));

    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [onClose, track.glassesDrop, track.scrollTour]);

  const toastText = isAr
    ? track.stepsAr[Math.min(step, 2)]
    : track.stepsEn[Math.min(step, 2)];

  const sunGradient = track.gradient;
  const auraColor = track.aura;
  const sunScale = entered ? track.scale : 0.45;
  const sunRotate = entered ? track.rotate : -24;
  const glassesTilt = track.glassesTilt;
  const mouth = track.mouth;

  return (
    <>
      <div
        aria-hidden="true"
        style={{
          opacity: entered ? 1 : 0,
          transition: "opacity 320ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className="pointer-events-none fixed inset-0 z-[120] flex items-center justify-center"
      >
        <div
          className="absolute h-60 w-60 rounded-full"
          style={{
            background: `radial-gradient(circle, ${auraColor} 0%, transparent 72%)`,
          }}
        />

        <div
          style={{
            transform: `translate3d(0, 0, 0) scale(${sunScale}) rotate(${sunRotate}deg)`,
            transition:
              count === 6
                ? "transform 900ms cubic-bezier(0.22, 1, 0.36, 1)"
                : "transform 480ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          className={`relative flex h-32 w-32 flex-col items-center justify-center rounded-full bg-gradient-to-br ${sunGradient} shadow-[0_0_70px_18px_rgba(220,107,65,0.42)] ring-2 ring-[#FAF0DC]/45 overflow-hidden`}
        >
          {/* Eyes / Dropping sunglasses */}
          {mouth === "sleep" ? (
            <svg viewBox="0 0 80 32" className="w-20 h-8" fill="none">
              <path d="M14 18 Q24 24 34 18" stroke="#2E130B" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M46 18 Q56 24 66 18" stroke="#2E130B" strokeWidth="3.5" strokeLinecap="round" />
            </svg>
          ) : (
            <svg
              viewBox="0 0 80 32"
              className="w-20 h-8"
              fill="none"
              style={{
                transform: glassesOn
                  ? `translate3d(0, 0, 0) rotate(${glassesTilt}deg)`
                  : "translate3d(0, -44px, 0)",
                transition: "transform 420ms cubic-bezier(0.34, 1.56, 0.64, 1)",
              }}
            >
              <rect x="6" y="6" width="28" height="18" rx="6" fill="#1D0C07" />
              <rect x="46" y="6" width="28" height="18" rx="6" fill="#1D0C07" />
              <path d="M34 11h12" stroke="#1D0C07" strokeWidth="4" strokeLinecap="round" />
              <path d="M12 11h8" stroke="#FAF0DC" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
              <path d="M52 11h8" stroke="#FAF0DC" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
            </svg>
          )}

          {/* Expressive mouth */}
          <svg viewBox="0 0 40 16" className="w-10 h-4 mt-1" fill="none">
            {mouth === "frown" && (
              <path d="M11 12 Q20 6 29 12" stroke="#2E130B" strokeWidth="3" strokeLinecap="round" />
            )}
            {mouth === "flat" && (
              <path d="M10 9 H30" stroke="#2E130B" strokeWidth="3" strokeLinecap="round" />
            )}
            {mouth === "smirk" && (
              <path d="M11 7 Q22 14 30 6" stroke="#2E130B" strokeWidth="3" strokeLinecap="round" />
            )}
            {mouth === "open" && (
              <circle cx="20" cy="9" r="4.5" stroke="#2E130B" strokeWidth="2.8" />
            )}
            {mouth === "wavy" && (
              <path d="M8 9 Q14 4 20 9 T32 9" stroke="#2E130B" strokeWidth="2.8" strokeLinecap="round" />
            )}
            {mouth === "sleep" && (
              <path d="M15 9 H25" stroke="#2E130B" strokeWidth="2.8" strokeLinecap="round" />
            )}
          </svg>
        </div>
      </div>

      <FloatingToast open={toastOpen}>
        <span className="text-terracotta" aria-hidden="true">☀</span>
        <span>{toastText}</span>
      </FloatingToast>
    </>
  );
}
