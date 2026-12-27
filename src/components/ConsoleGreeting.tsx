"use client";

import { useEffect } from "react";
import {
  getSolarMoment,
  SOLAR_SECRETS,
  triggerDuskPulse,
  triggerEclipse,
  triggerPartialEclipse,
  triggerSolarStorm,
  triggerSunrise,
  triggerTotalEclipse,
} from "@/lib/solar";
import { emitSecret } from "@/lib/secrets";

declare global {
  interface Window {
    shamsgiyat?: {
      help: () => void;
      sun: () => void;
      egypt: () => void;
      eclipse: () => void;
      totalEclipse: () => void;
      miniEclipse: () => void;
      pulse: () => void;
      storm: () => void;
      sunrise: () => void;
      classified: () => void;
      honest: () => void;
      client: () => void;
      radio: () => void;
      bug: () => void;
      stats: () => void;
    };
  }
}

let greeted = false;

function buildAsciiArc(elevationDeg: number): string {
  const slots = 9;
  const clamped = Math.max(0, Math.min(68, elevationDeg));
  const idx = Math.round((clamped / 68) * (slots - 1));
  const line = Array.from({ length: slots }, (_, i) => (i === idx ? "☀" : "·")).join(" ");
  return `  ${line}\n───────────────────`;
}

export function ConsoleGreeting() {
  useEffect(() => {
    window.shamsgiyat = {
      help() {
        const isAr = document.documentElement.lang === "ar";
        const header = isAr
          ? "☀ دليل الظواهر والتفاصيل الخفية — Shamsgiyat"
          : "☀ Hidden Details & Solar Guide — Shamsgiyat";
        const lines = SOLAR_SECRETS.map((s) => {
          const cmds = s.commands?.length ? ` · ${s.commands.join(" · ")}` : "";
          return isAr
            ? `• ${s.titleAr} (${s.surfaceAr})\n  ${s.clueAr}\n  ${s.triggerAr}${cmds}`
            : `• ${s.titleEn} (${s.surface})\n  ${s.clueEn}\n  ${s.triggerEn}${cmds}`;
        }).join("\n\n");
        const footer = isAr
          ? "\n─────────────────────────────\nيمكنك أيضاً كتابة «أسرار» في Ctrl+K لفتح الدليل."
          : "\n─────────────────────────────\nYou can also type “secrets” in Ctrl+K to open the guide.";
        console.info(
          `%c${header}%c\n─────────────────────────────\n${lines}${footer}`,
          "color:#DC6B41;font-family:Georgia,serif;font-size:13px;font-weight:700;padding:2px 0;",
          "color:#7A4C3C;font-family:monospace;font-size:11px;line-height:1.75;"
        );
      },
      sun() {
        const m = getSolarMoment();
        console.info(
          `%c☀ ${m.labelAr} · ${m.labelEn} (${m.elevationDeg}°)%c\n${buildAsciiArc(m.elevationDeg)}\n${m.lineAr}\n${m.lineEn}`,
          "color:#DC6B41;font-family:Georgia,serif;font-size:13px;font-weight:600;",
          "color:#7A4C3C;font-family:monospace;font-size:11px;line-height:1.7;"
        );
      },
      egypt() {
        console.info(
          "%c◈ مـصـر · EGYPT — 100% Independent%c\n" +
            "Shamsgiyat (الشمس للبرمجيات)\n" +
            "─────────────────────────────\n" +
            "Apps:   وتزودوا · راديو شمس · خيال · بصيرة\n" +
            "Ethos:  Local-first · Zero ads · Zero hidden trackers\n" +
            "Craft:  Designed natively for Arabic (RTL) & English (LTR)\n" +
            "Verify: /verify  ·  Source: github.com/MoAymanShams/Shamsgiyat",
          "color:#DC6B41;font-family:Georgia,serif;font-size:13px;font-weight:700;padding:2px 0;",
          "color:#7A4C3C;font-family:monospace;font-size:11px;line-height:1.75;"
        );
      },
      eclipse() {
        triggerEclipse();
      },
      totalEclipse() {
        triggerTotalEclipse();
      },
      miniEclipse() {
        triggerPartialEclipse();
      },
      pulse() {
        triggerDuskPulse();
      },
      storm() {
        triggerSolarStorm();
      },
      sunrise() {
        triggerSunrise();
      },
      classified() {
        emitSecret("open", "top-secret", "console");
      },
      honest() {
        emitSecret("toggle", "honest", "console");
      },
      client() {
        emitSecret("open", "client-feedback", "console");
      },
      radio() {
        emitSecret("open", "radio-404", "console");
      },
      bug() {
        emitSecret("open", "bug-whack", "console");
      },
      stats() {
        emitSecret("open", "overthinker", "console");
      },
    };

    // #6 Away tab message — softly restores original title on return
    let savedTitle = "";
    const onVisibility = () => {
      if (document.hidden) {
        savedTitle = document.title;
        const isAr = document.documentElement.lang === "ar";
        document.title = isAr ? "الشمس بانتظارك ☀" : "The sun awaits ☀";
      } else if (savedTitle) {
        document.title = savedTitle;
        savedTitle = "";
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    if (!greeted) {
      greeted = true;
      console.info(
        "%c☀ Shamsgiyat — الشمس للبرمجيات%c\n100% Egyptian · Independent software studio.\nVerify: /verify · Try: shamsgiyat.help()",
        "color:#DC6B41;font-family:Georgia,serif;font-size:15px;font-weight:600;padding:4px 0;",
        "color:#7A4C3C;font-family:monospace;font-size:11px;line-height:1.7;"
      );
    }

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      if (savedTitle) document.title = savedTitle;
    };
  }, []);

  return null;
}
