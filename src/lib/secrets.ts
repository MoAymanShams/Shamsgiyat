"use client";

import { triggerDuskPulse } from "@/lib/solar";

export type SecretId =
  | "top-secret"
  | "honest"
  | "tantrum"
  | "bug-whack"
  | "client-feedback"
  | "radio-404"
  | "overthinker";

export type SecretAction = "open" | "close" | "toggle";

export interface SecretEventDetail {
  id: SecretId;
  source?: string;
}

const EVENT_MAP: Record<SecretAction, string> = {
  open: "shams:secret-open",
  close: "shams:secret-close",
  toggle: "shams:secret-toggle",
};

export function emitSecret(action: SecretAction, id: SecretId, source?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<SecretEventDetail>(EVENT_MAP[action], {
      detail: { id, source },
    })
  );
}

export function isMotionReduced(): boolean {
  if (typeof window === "undefined") return true;
  return (
    document.documentElement.getAttribute("data-perf") === "minimal" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Cooldown wrapper around triggerDuskPulse() so rapid clicks
 * (e.g. radio Play button) never leave the theme inverted.
 */
let lastPulseAt = 0;
export function triggerDuskPulseSafe(cooldownMs = 3000): boolean {
  const now = Date.now();
  if (now - lastPulseAt < cooldownMs) return false;
  lastPulseAt = now;
  triggerDuskPulse();
  return true;
}

// ── Session-only state helpers (never localStorage) ──────────────────────────
const TANTRUM_KEY = "shams_tantrum_count";
const BUG_HIGH_KEY = "shams_bug_highscore";

export function getSessionNumber(key: string): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = window.sessionStorage.getItem(key);
    const num = Number(raw);
    return Number.isFinite(num) && num > 0 ? num : 0;
  } catch {
    return 0;
  }
}

export function setSessionNumber(key: string, value: number) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(key, String(Math.max(0, Math.floor(value))));
  } catch {
    // Ignore restricted storage contexts
  }
}

export function bumpTantrumCount(): number {
  const next = getSessionNumber(TANTRUM_KEY) + 1;
  setSessionNumber(TANTRUM_KEY, next);
  return next;
}

export function getBugHighScore(): number {
  return getSessionNumber(BUG_HIGH_KEY);
}

export function saveBugHighScore(score: number): number {
  const best = Math.max(getBugHighScore(), score);
  setSessionNumber(BUG_HIGH_KEY, best);
  return best;
}

// ── Lightweight Web Audio API Synthesizer (zero MP3 assets) ──────────────────
let audioCtx: AudioContext | null = null;
let lofiTimer: number | null = null;
let lofiGain: GainNode | null = null;
let lofiActive = false;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx || audioCtx.state === "closed") {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playBoing(muted = false) {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(220, now);
  osc.frequency.exponentialRampToValueAtTime(480, now + 0.08);
  osc.frequency.exponentialRampToValueAtTime(190, now + 0.22);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.11, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.26);
}

export function playPop(combo = 1, muted = false) {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const baseFreq = Math.min(340 + combo * 65, 880);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(baseFreq, now);
  osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.45, now + 0.055);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.12, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.12);
}

export function playBeep(muted = false) {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(660, now);
  osc.frequency.setValueAtTime(880, now + 0.09);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.09, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.24);
}

export function playStaticBurst(durationMs = 260, muted = false) {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const frames = Math.max(1, Math.floor((ctx.sampleRate * durationMs) / 1000));
  const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i++) {
    data[i] = (Math.random() * 2 - 1) * 0.35;
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 1400;
  filter.Q.value = 1.6;

  const gain = ctx.createGain();
  const now = ctx.currentTime;
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.08, now + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.001, now + durationMs / 1000);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start(now);
}

const LOFI_CHORDS: number[][] = [
  [220.0, 261.63, 329.63, 392.0], // Am7
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [196.0, 246.94, 293.66, 392.0], // G6
  [164.81, 196.0, 246.94, 293.66], // Em7
];

export function startLofiLoop(muted = false) {
  stopLofiLoop();
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  lofiActive = true;
  lofiGain = ctx.createGain();
  lofiGain.gain.value = 0.045;
  const lowpass = ctx.createBiquadFilter();
  lowpass.type = "lowpass";
  lowpass.frequency.value = 620;
  lofiGain.connect(lowpass);
  lowpass.connect(ctx.destination);

  let step = 0;
  const playChord = () => {
    if (!lofiActive || !audioCtx || !lofiGain || audioCtx.state === "closed") {
      return;
    }
    const chord = LOFI_CHORDS[step % LOFI_CHORDS.length];
    step += 1;
    const now = audioCtx.currentTime;
    chord.forEach((freq, idx) => {
      if (!audioCtx || !lofiGain) return;
      const osc = audioCtx.createOscillator();
      const noteGain = audioCtx.createGain();
      osc.type = idx === 0 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq, now);
      noteGain.gain.setValueAtTime(0.001, now);
      noteGain.gain.linearRampToValueAtTime(idx === 0 ? 0.45 : 0.25, now + 0.35);
      noteGain.gain.exponentialRampToValueAtTime(0.001, now + 2.6);
      osc.connect(noteGain);
      noteGain.connect(lofiGain);
      osc.start(now);
      osc.stop(now + 2.7);
    });
  };

  playChord();
  lofiTimer = window.setInterval(playChord, 2600);
}

export function stopLofiLoop() {
  lofiActive = false;
  if (lofiTimer !== null) {
    window.clearInterval(lofiTimer);
    lofiTimer = null;
  }
  if (lofiGain) {
    try {
      lofiGain.disconnect();
    } catch {
      // Ignore already disconnected node
    }
    lofiGain = null;
  }
}

export function disposeSecretAudio() {
  stopLofiLoop();
  if (audioCtx && audioCtx.state !== "closed") {
    audioCtx.close().catch(() => {});
  }
  audioCtx = null;
}
