"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  MessageSquare,
  Palette,
  RotateCcw,
  Shuffle,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { playPop } from "@/lib/secrets";

interface ClientFeedbackWidgetProps {
  onClose: () => void;
}

type ClientEffectId =
  | "biglogo"
  | "logobg"
  | "font"
  | "palette"
  | "neon"
  | "newspaper"
  | "luxury"
  | "badges"
  | "skew"
  | "bigbuttons"
  | "wobble"
  | "retro98"
  | "glass"
  | "centerall";

const CLIENT_CLASS_MAP: Partial<Record<ClientEffectId, string>> = {
  biglogo: "shams-client-biglogo",
  logobg: "shams-client-logobg",
  font: "shams-client-font",
  neon: "shams-client-neon",
  newspaper: "shams-client-newspaper",
  luxury: "shams-client-luxury",
  badges: "shams-client-badges",
  skew: "shams-client-skew",
  bigbuttons: "shams-client-bigbuttons",
  wobble: "shams-client-wobble",
  retro98: "shams-client-retro98",
  glass: "shams-client-glass",
  centerall: "shams-client-centerall",
};

const ALL_CLIENT_CLASSES = Object.values(CLIENT_CLASS_MAP) as string[];

const PALETTE_VARS = [
  "--surface-page",
  "--surface-card",
  "--surface-card-hover",
  "--surface-elevated",
  "--surface-nav",
  "--ink-primary",
  "--ink-secondary",
  "--ink-tertiary",
  "--terracotta",
  "--terracotta-text",
  "--border-hairline",
  "--btn-primary-bg",
  "--btn-primary-hover",
  "--btn-primary-fg",
  "--client-hue-shift",
  "--client-sat",
  "--client-contrast",
] as const;

interface ClientRequestDef {
  id: ClientEffectId;
  draftAr: string;
  finalAr: string;
  draftEn: string;
  finalEn: string;
}

const REQUEST_CATALOG: ClientRequestDef[] = [
  {
    id: "biglogo",
    draftAr: "الموقع هادي وجميل جداً بس…",
    finalAr: "الموقع هادي أوي… كبّر اللوجو وخليه يصرخ عشان العميل يشوف البراند!",
    draftEn: "The site looks really clean and calm…",
    finalEn: "It's way too calm… make the logo HUGE so everyone feels the brand!",
  },
  {
    id: "logobg",
    draftAr: "تمام اللوجو بقى واضح… بس استنى",
    finalAr: "خلّي «الشمس للبرمجيات» فوقه، واللوجو نفسه وراها في الخلفية!",
    draftEn: "Nice, it's big now… wait a sec",
    finalEn: "Stack “Shamsgiyat” on top with the logo behind it as a backdrop!",
  },
  {
    id: "font",
    draftAr: "بصراحة الخط ده شيك أوي…",
    finalAr: "الخط شيك بس ناشف شوية، خليه مايل ومرح وكله حيوية!",
    draftEn: "Honestly this typography is lovely…",
    finalEn: "The font is nice, just too serious. Make it bouncy and playful!",
  },
  {
    id: "palette",
    draftAr: "الألوان متناسقة ومريحة للعين…",
    finalAr: "الألوان باهتة أوي! غيّر باليتة الموقع والشمس كلها لألوان فاقعة بتباين عالي!",
    draftEn: "These warm colors feel very nice…",
    finalEn: "Colors feel shy! Blast the whole site and hero sun with a wild palette!",
  },
  {
    id: "neon",
    draftAr: "خلاص كده تمام… مش ناقص حاجة",
    finalAr: "محتاجين لمسة ثقة… حط إطارات نيون حوالين كل قسم وخلّي الكروت تتمرجح!",
    draftEn: "Okay yeah, it's perfect now…",
    finalEn: "Needs more confidence. Neon outlines everywhere and a slight tilt!",
  },
  {
    id: "newspaper",
    draftAr: "شكله عصري وحلو بس…",
    finalAr: "خليه رسمي أكتر شبه جريدة الصباح، حدود مزدوجة حادة ووقار!",
    draftEn: "Very modern, love it, though…",
    finalEn: "Make it official like a morning newspaper—crisp double borders!",
  },
  {
    id: "luxury",
    draftAr: "الألوان حلوة بس إحنا عايزين هيبة…",
    finalAr: "محتاجين شوية فخامة! اقلبه أسود فاحم وذهبي لامع كأنه متجر عطور!",
    draftEn: "Colors are nice, but we need prestige…",
    finalEn: "Make it LUXURY! Pitch black and gleaming gold everywhere!",
  },
  {
    id: "badges",
    draftAr: "البطاقات نضيفة ومرتبة…",
    finalAr: "حط كلمة «جديد!» حمراء بتنور فوق كل بطاقة عشان الناس تاخد بالها!",
    draftEn: "The cards are super clean…",
    finalEn: "Slap a pulsing red NEW! badge on every single card!",
  },
  {
    id: "skew",
    draftAr: "التصميم مظبوط ومستقيم أوي…",
    finalAr: "مستقيم زيادة عن اللزوم! زحلق الأقسام بزاوية زي عروض البوربوينت!",
    draftEn: "Everything is aligned so neatly…",
    finalEn: "Too straight! Tilt the sections dramatically like a PowerPoint slide!",
  },
  {
    id: "bigbuttons",
    draftAr: "الأزرار واضحة وسهلة بس…",
    finalAr: "محتاجين ثقة أكتر… كبّر كل الأزرار وخليها تتوهج كأنها بتنادي المستخدم!",
    draftEn: "Buttons are clear enough, wait…",
    finalEn: "Make every CTA button huge and glowing so nobody misses them!",
  },
  {
    id: "wobble",
    draftAr: "الصفحة هادية ومريحة للعين…",
    finalAr: "الموقع ميت شوية، خلي البطاقات تتحرك وترقص عشان يبقى حي!",
    draftEn: "The page feels very calm and still…",
    finalEn: "Too static! Make the cards wobble so the site feels ALIVE!",
  },
  {
    id: "retro98",
    draftAr: "عايزين لمسة أصالة وحنين…",
    finalAr: "ارجع بينا لتسعينيات الويب! حدود رمادية وروابط زرقاء بخط تحتها!",
    draftEn: "We want something nostalgic…",
    finalEn: "Take us back to Web 1998! Gray outset borders and blue underlined links!",
  },
  {
    id: "glass",
    draftAr: "الخلفيات لطيفة جداً…",
    finalAr: "ممكن تخلّيه شفاف زي الإزاز؟ زوّد الـ blur ولمّع كل الحدود أبيض!",
    draftEn: "The surfaces are pretty nice…",
    finalEn: "Make it glassy! Crank up the blur and give every card shiny white edges!",
  },
  {
    id: "centerall",
    draftAr: "التنسيق يجنّن بس جت لي فكرة…",
    finalAr: "خلّي كل الكلام في نص الصفحة بالظبط كأنه دعوة فرح!",
    draftEn: "Layout is great, wait, new idea…",
    finalEn: "Center-align EVERY single line like a wedding invitation!",
  },
];

const CLOSING_LINE = {
  draftAr: "بجد شكراً جداً على صبرك…",
  finalAr: "تحفة فنية! بس بيني وبينك… نقدر نرجعه زي الأول؟",
  draftEn: "Thank you so much for your patience…",
  finalEn: "Masterpiece! Actually… can we go back to the original version?",
};

function pickRandomTrack(): ClientRequestDef[] {
  const pool = REQUEST_CATALOG.filter((r) => r.id !== "logobg");
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const picked = pool.slice(0, 5);
  // Guarantee if biglogo is picked, logobg immediately follows it!
  const bigIdx = picked.findIndex((r) => r.id === "biglogo");
  const logoBgDef = REQUEST_CATALOG.find((r) => r.id === "logobg");
  if (bigIdx !== -1 && logoBgDef) {
    picked.splice(bigIdx + 1, 0, logoBgDef);
    if (picked.length > 5) picked.pop();
  }
  // Always keep palette in the mix if missing so user gets full-page color fun
  if (!picked.some((r) => r.id === "palette")) {
    const pal = REQUEST_CATALOG.find((r) => r.id === "palette");
    if (pal) picked[Math.min(2, picked.length - 1)] = pal;
  }
  return picked;
}

function applyRandomHighContrastPalette(): string {
  const html = document.documentElement;
  const h = Math.floor(Math.random() * 360);
  const accentH = (h + 150 + Math.floor(Math.random() * 60)) % 360;
  const inkH = (h + 180) % 360;
  const darkBg = Math.random() > 0.5;
  const canvasHue = Math.floor(45 + Math.random() * 270);
  const canvasSat = (1.55 + Math.random() * 1.15).toFixed(2);
  const canvasContrast = (1.12 + Math.random() * 0.25).toFixed(2);

  const palette: Record<(typeof PALETTE_VARS)[number], string> = darkBg
    ? {
        "--surface-page": `hsl(${h}, 72%, 8%)`,
        "--surface-card": `hsla(${h}, 68%, 14%, 0.85)`,
        "--surface-card-hover": `hsl(${h}, 70%, 17%)`,
        "--surface-elevated": `hsl(${h}, 68%, 13%)`,
        "--surface-nav": `hsla(${h}, 72%, 8%, 0.9)`,
        "--ink-primary": `hsl(${inkH}, 95%, 92%)`,
        "--ink-secondary": `hsl(${(h + 45) % 360}, 92%, 78%)`,
        "--ink-tertiary": `hsl(${(h + 90) % 360}, 78%, 70%)`,
        "--terracotta": `hsl(${accentH}, 98%, 58%)`,
        "--terracotta-text": `hsl(${accentH}, 98%, 68%)`,
        "--border-hairline": `hsla(${accentH}, 95%, 60%, 0.45)`,
        "--btn-primary-bg": `hsl(${accentH}, 98%, 56%)`,
        "--btn-primary-hover": `hsl(${(accentH + 30) % 360}, 96%, 62%)`,
        "--btn-primary-fg": `hsl(${h}, 85%, 7%)`,
        "--client-hue-shift": `${canvasHue}deg`,
        "--client-sat": canvasSat,
        "--client-contrast": canvasContrast,
      }
    : {
        "--surface-page": `hsl(${h}, 82%, 93%)`,
        "--surface-card": `hsla(${h}, 76%, 86%, 0.78)`,
        "--surface-card-hover": `hsl(${h}, 86%, 95%)`,
        "--surface-elevated": `hsl(${h}, 76%, 85%)`,
        "--surface-nav": `hsla(${h}, 82%, 93%, 0.92)`,
        "--ink-primary": `hsl(${inkH}, 88%, 11%)`,
        "--ink-secondary": `hsl(${inkH}, 80%, 20%)`,
        "--ink-tertiary": `hsl(${(h + 210) % 360}, 65%, 28%)`,
        "--terracotta": `hsl(${accentH}, 92%, 40%)`,
        "--terracotta-text": `hsl(${accentH}, 94%, 30%)`,
        "--border-hairline": `hsla(${inkH}, 75%, 18%, 0.32)`,
        "--btn-primary-bg": `hsl(${inkH}, 90%, 12%)`,
        "--btn-primary-hover": `hsl(${accentH}, 92%, 40%)`,
        "--btn-primary-fg": `hsl(${h}, 95%, 96%)`,
        "--client-hue-shift": `${canvasHue}deg`,
        "--client-sat": canvasSat,
        "--client-contrast": canvasContrast,
      };

  for (const key of PALETTE_VARS) {
    html.style.setProperty(key, palette[key]);
  }
  html.classList.add("shams-client-palette");
  return darkBg ? `Dark ${h}°` : `Light ${h}°`;
}

function clearAllClientOverrides() {
  const html = document.documentElement;
  ALL_CLIENT_CLASSES.forEach((cls) => html.classList.remove(cls));
  html.classList.remove("shams-client-palette");
  PALETTE_VARS.forEach((v) => html.style.removeProperty(v));
}

const RETRY_LINES = {
  draftAr: "أيوه كده ارتحت أوي… فعلاً الأول أحلى",
  finalAr: "بصراحة الأول أحلى! استنى بقى… جت لي فكرة تانية أروع!",
  draftEn: "Oh yeah, much better… the original is cleaner",
  finalEn: "Honestly the original wins! Wait… I just had an even BETTER idea!",
};

export function ClientFeedbackWidget({ onClose }: ClientFeedbackWidgetProps) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const [track, setTrack] = useState<ClientRequestDef[]>(() => pickRandomTrack());
  const [step, setStep] = useState(0);
  const [history, setHistory] = useState<string[]>([]);
  const [liveText, setLiveText] = useState("");
  const [clientState, setClientState] = useState<
    "idle" | "typing" | "thinking" | "deleting"
  >("idle");
  const [muted, setMuted] = useState(false);
  const [paletteApplied, setPaletteApplied] = useState(false);
  const [paletteTag, setPaletteTag] = useState<string | null>(null);
  const [entered, setEntered] = useState(false);
  const [closing, setClosing] = useState(false);
  const timersRef = useRef<number[]>([]);
  const closeTimerRef = useRef<number | null>(null);
  const trackRef = useRef(track);

  useEffect(() => {
    trackRef.current = track;
  }, [track]);

  useEffect(() => {
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => setEntered(true));
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  }, []);

  const safeClose = useCallback(() => {
    if (closing) return;
    clearTimers();
    clearAllClientOverrides();
    setClosing(true);
    setEntered(false);
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      onClose();
    }, 320);
  }, [clearTimers, closing, onClose]);

  // Intercept Escape so closing via keyboard also slides down smoothly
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
    return () => {
      clearTimers();
      clearAllClientOverrides();
    };
  }, [clearTimers]);

  const playDraftAndType = useCallback(
    (msgIndex: number, activeTrack?: ClientRequestDef[]) => {
      clearTimers();
      const list = activeTrack ?? trackRef.current;
      const isClosing = msgIndex >= list.length;
      const draft = isClosing
        ? isAr
          ? CLOSING_LINE.draftAr
          : CLOSING_LINE.draftEn
        : isAr
        ? list[msgIndex].draftAr
        : list[msgIndex].draftEn;
      const finalText = isClosing
        ? isAr
          ? CLOSING_LINE.finalAr
          : CLOSING_LINE.finalEn
        : isAr
        ? list[msgIndex].finalAr
        : list[msgIndex].finalEn;

      setLiveText("");
      setClientState("thinking");

      const runFinalType = () => {
        setClientState("typing");
        const chars = Array.from(finalText);
        let i = 0;
        const typeNext = () => {
          i += 1;
          setLiveText(chars.slice(0, i).join(""));
          if (i < chars.length) {
            const ch = chars[i - 1];
            const pause =
              ch === "…" || ch === "!" || ch === "؟" || ch === "?"
                ? 200
                : 22 + Math.random() * 26;
            schedule(typeNext, pause);
          } else {
            schedule(() => {
              setHistory((prev) => [...prev.slice(-1), finalText]);
              setLiveText("");
              setStep(msgIndex);
              setClientState("idle");
              playPop(Math.min(msgIndex + 1, 4), muted);
            }, 160);
          }
        };
        schedule(typeNext, 40);
      };

      const runDeleteDraft = () => {
        setClientState("deleting");
        const chars = Array.from(draft);
        let len = chars.length;
        const delNext = () => {
          len -= 1;
          setLiveText(chars.slice(0, Math.max(0, len)).join(""));
          if (len > 0) {
            schedule(delNext, 15);
          } else {
            setClientState("thinking");
            schedule(runFinalType, 440);
          }
        };
        schedule(delNext, 40);
      };

      schedule(() => {
        setClientState("typing");
        const chars = Array.from(draft);
        let i = 0;
        const draftNext = () => {
          i += 1;
          setLiveText(chars.slice(0, i).join(""));
          if (i < chars.length) {
            schedule(draftNext, 24 + Math.random() * 24);
          } else {
            setClientState("thinking");
            schedule(runDeleteDraft, 600);
          }
        };
        schedule(draftNext, 30);
      }, 360);
    },
    [clearTimers, isAr, muted, schedule]
  );

  // Strict Mode safe opening trigger
  useEffect(() => {
    const startId = window.setTimeout(() => {
      playDraftAndType(0);
    }, 0);
    return () => {
      window.clearTimeout(startId);
      clearTimers();
    };
  }, [clearTimers, playDraftAndType]);

  const busy = clientState !== "idle";

  const applyEffect = (id: ClientEffectId) => {
    if (id === "palette") {
      setPaletteTag(applyRandomHighContrastPalette());
      setPaletteApplied(true);
      return;
    }
    const cls = CLIENT_CLASS_MAP[id];
    if (cls) {
      document.documentElement.classList.add(cls);
    }
  };

  const applyNext = () => {
    if (busy) return;
    if (step < track.length) {
      applyEffect(track[step].id);
      playDraftAndType(step + 1);
      return;
    }

    // "Restore Original" restores the site cleanly, reacts, then starts a fresh round!
    clearTimers();
    clearAllClientOverrides();
    setPaletteApplied(false);
    setPaletteTag(null);
    setClientState("thinking");
    setLiveText("");

    const retryText = isAr ? RETRY_LINES.finalAr : RETRY_LINES.finalEn;
    const retryDraft = isAr ? RETRY_LINES.draftAr : RETRY_LINES.draftEn;

    schedule(() => {
      setClientState("typing");
      const draftChars = Array.from(retryDraft);
      let d = 0;
      const typeDraft = () => {
        d += 1;
        setLiveText(draftChars.slice(0, d).join(""));
        if (d < draftChars.length) {
          schedule(typeDraft, 24 + Math.random() * 22);
        } else {
          setClientState("thinking");
          schedule(() => {
            setClientState("deleting");
            let len = draftChars.length;
            const eraseDraft = () => {
              len -= 1;
              setLiveText(draftChars.slice(0, Math.max(0, len)).join(""));
              if (len > 0) {
                schedule(eraseDraft, 14);
              } else {
                setClientState("typing");
                const finalChars = Array.from(retryText);
                let i = 0;
                const typeFinal = () => {
                  i += 1;
                  setLiveText(finalChars.slice(0, i).join(""));
                  if (i < finalChars.length) {
                    schedule(typeFinal, 22 + Math.random() * 24);
                  } else {
                    schedule(() => {
                      setHistory([retryText]);
                      setLiveText("");
                      playPop(2, muted);
                      // Start a brand-new shuffled round automatically
                      const nextTrack = pickRandomTrack();
                      setTrack(nextTrack);
                      trackRef.current = nextTrack;
                      setStep(0);
                      schedule(() => playDraftAndType(0, nextTrack), 950);
                    }, 180);
                  }
                };
                schedule(typeFinal, 40);
              }
            };
            schedule(eraseDraft, 40);
          }, 550);
        }
      };
      schedule(typeDraft, 30);
    }, 320);
  };

  const handleRerollPalette = () => {
    setPaletteTag(applyRandomHighContrastPalette());
    setPaletteApplied(true);
    playPop(3, muted);
  };

  const handleNewClient = () => {
    clearTimers();
    clearAllClientOverrides();
    setPaletteApplied(false);
    setPaletteTag(null);
    setHistory([]);
    setStep(0);
    const nextTrack = pickRandomTrack();
    setTrack(nextTrack);
    trackRef.current = nextTrack;
    playDraftAndType(0, nextTrack);
  };

  const statusLabel =
    clientState === "typing"
      ? isAr
        ? "يكتب الآن..."
        : "Typing..."
      : clientState === "deleting"
      ? isAr
        ? "تراجع ومسح الرسالة..."
        : "Erasing draft..."
      : clientState === "thinking"
      ? isAr
        ? "بيفكر..."
        : "Thinking..."
      : isAr
      ? "متصل الآن"
      : "Online";

  return (
    <div
      role="region"
      aria-label={isAr ? "محاكي العميل المستفز" : "Client Feedback Mode"}
      style={{
        transform:
          entered && !closing
            ? "translate3d(0, 0, 0)"
            : "translate3d(0, calc(100% + 2.5rem), 0)",
        opacity: entered && !closing ? 1 : 0,
        transition: closing
          ? "transform 300ms cubic-bezier(0.4, 0, 1, 1), opacity 260ms ease"
          : "transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 300ms ease",
      }}
      className={`fixed bottom-5 start-5 z-[75] w-80 max-w-[calc(100vw-2.5rem)] rounded-2xl border border-[#DC6B41]/45 bg-[#1D0C07]/95 text-[#FAF0DC] backdrop-blur-md p-4 shadow-2xl space-y-3 will-change-transform motion-reduce:transition-none ${
        entered && !closing ? "" : "pointer-events-none"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#F4C7A1]">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
          <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            {isAr
              ? `العميل · ${statusLabel}`
              : `Client · ${statusLabel}`}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleNewClient}
            title={isAr ? "عميل جديد (مسار عشوائي)" : "New Client (Random Track)"}
            aria-label={isAr ? "عميل جديد" : "New Client"}
            className="rounded-md p-1 text-[#F4C7A1]/70 hover:text-[#FAF0DC] cursor-pointer"
          >
            <Shuffle className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? "Unmute" : "Mute"}
            className="rounded-md p-1 text-[#F4C7A1]/70 hover:text-[#FAF0DC] cursor-pointer"
          >
            {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={safeClose}
            aria-label={isAr ? "إغلاق" : "Close"}
            className="rounded-md p-1 text-[#F4C7A1]/70 hover:text-[#FAF0DC] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="space-y-2 max-h-44 overflow-y-auto">
        {history.map((msg, idx) => (
          <p
            key={`${idx}-${msg.slice(0, 10)}`}
            className={`rounded-xl px-3 py-2 text-xs leading-relaxed ${
              !busy && idx === history.length - 1
                ? "bg-[#FAF0DC]/12 text-[#FAF0DC] border border-[#F4C7A1]/20"
                : "bg-[#FAF0DC]/6 text-[#F4C7A1]/60 text-[11px]"
            }`}
          >
            “{msg}”
          </p>
        ))}

        {busy && (
          <div className="rounded-xl border border-dashed border-[#F4C7A1]/30 bg-[#FAF0DC]/8 px-3 py-2 text-xs leading-relaxed text-[#F4C7A1] min-h-[2.25rem]">
            {liveText ? (
              <span>
                {liveText}
                <span className="inline-block w-[2px] h-3.5 ms-0.5 align-middle bg-[#DC6B41] animate-pulse" />
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[11px]">
                <span>{statusLabel}</span>
                <span className="inline-flex gap-0.5">
                  <span className="h-1 w-1 rounded-full bg-[#F4C7A1] animate-bounce [animation-delay:0ms]" />
                  <span className="h-1 w-1 rounded-full bg-[#F4C7A1] animate-bounce [animation-delay:120ms]" />
                  <span className="h-1 w-1 rounded-full bg-[#F4C7A1] animate-bounce [animation-delay:240ms]" />
                </span>
              </span>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={applyNext}
          className="flex-1 rounded-lg bg-[#DC6B41] px-3 py-1.5 font-mono text-[10px] font-semibold text-[#FAF0DC] hover:bg-[#BA4F2C] disabled:opacity-60 transition-colors cursor-pointer"
        >
          {step < track.length
            ? isAr
              ? `طبّق (${step + 1}/${track.length})`
              : `Apply (${step + 1}/${track.length})`
            : isAr
            ? "رجّعه زي الأول"
            : "Restore Original"}
        </button>

        {paletteApplied && (
          <button
            type="button"
            onClick={handleRerollPalette}
            title={paletteTag ?? undefined}
            className="inline-flex items-center gap-1 rounded-lg border border-[#F4C7A1]/35 bg-[#FAF0DC]/8 px-2.5 py-1.5 font-mono text-[10px] text-[#F4C7A1] hover:bg-[#FAF0DC]/15 transition-colors cursor-pointer"
          >
            <Palette className="h-3 w-3" aria-hidden="true" />
            <span>{isAr ? "ألوان تانية" : "Reroll"}</span>
          </button>
        )}

        <button
          type="button"
          onClick={safeClose}
          className="inline-flex items-center gap-1 rounded-lg border border-[#F4C7A1]/25 px-2.5 py-1.5 font-mono text-[10px] text-[#F4C7A1]/85 hover:text-[#FAF0DC] hover:border-[#F4C7A1]/50 transition-colors cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" aria-hidden="true" />
          <span>{isAr ? "اطرد العميل" : "Fire"}</span>
        </button>
      </div>
    </div>
  );
}
