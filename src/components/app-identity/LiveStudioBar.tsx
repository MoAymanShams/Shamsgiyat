"use client";

import { useState, useSyncExternalStore } from "react";
import { Check, Copy, Palette, X } from "lucide-react";
import type {
  AppFontChoice,
  AppIdentityConfig,
  AppLayoutVariant,
  AppSceneVariant,
} from "@/data/apps";
import { ThemedSelect } from "@/components/ThemedSelect";
import { copyToClipboard } from "@/lib/clipboard";

const emptySubscribe = () => () => {};

function getLiveStudioVisible() {
  const isDev = process.env.NODE_ENV === "development";
  const hasParam =
    new URLSearchParams(window.location.search).get("studio") === "1";
  return isDev || hasParam;
}

interface LiveStudioBarProps {
  identity: AppIdentityConfig;
  onChange: (next: AppIdentityConfig) => void;
}

const LAYOUTS: AppLayoutVariant[] = [
  "editorial-split",
  "immersive-hero",
  "bento-instrument",
  "minimal-spec",
];

const SCENES: AppSceneVariant[] = [
  "sunset-horizon",
  "wireframe-prism",
  "particle-field",
  "gradient-mesh",
];

const FONTS: AppFontChoice[] = [
  "serif",
  "grotesk",
  "display-bold",
  "sans",
  "mono",
  "thmanyah-display",
  "thmanyah-sans",
  "thmanyah-text",
];

export function LiveStudioBar({ identity, onChange }: LiveStudioBarProps) {
  const visible = useSyncExternalStore(
    emptySubscribe,
    getLiveStudioVisible,
    () => false
  );
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!visible) return null;

  const copyConfig = async () => {
    const ok = await copyToClipboard(JSON.stringify(identity, null, 2));
    if (!ok) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="fixed bottom-5 end-5 z-50"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] shadow-xl cursor-pointer transition-transform hover:scale-105"
          style={{
            backgroundColor: "var(--app-ink)",
            color: "var(--app-bg)",
          }}
        >
          <Palette className="h-3.5 w-3.5" style={{ color: "var(--app-accent)" }} />
          <span>Customize Identity</span>
        </button>
      ) : (
        <div
          className="w-80 rounded-2xl p-5 shadow-2xl space-y-4"
          style={{
            backgroundColor: "var(--app-surface)",
            border: "1px solid var(--app-border)",
            color: "var(--app-ink)",
          }}
        >
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] font-bold">
              Identity Studio
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close identity studio"
              className="rounded-full p-1 hover:opacity-70 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-3 text-xs">
            <ThemedSelect
              label="Layout Variant"
              value={identity.layout}
              options={LAYOUTS}
              onChange={(layout) => onChange({ ...identity, layout })}
            />

            <ThemedSelect
              label="Three.js Scene"
              value={identity.scene}
              options={SCENES}
              onChange={(scene) => onChange({ ...identity, scene })}
            />

            <ThemedSelect
              label="Display Typography"
              value={identity.typography.displayFont}
              options={FONTS}
              onChange={(displayFont) =>
                onChange({
                  ...identity,
                  typography: { ...identity.typography, displayFont },
                })
              }
            />

            <label className="flex items-center justify-between pt-1">
              <span className="font-mono text-[10px] uppercase opacity-75">
                Accent Color
              </span>
              <input
                type="color"
                value={identity.palette.accent}
                onChange={(e) =>
                  onChange({
                    ...identity,
                    palette: { ...identity.palette, accent: e.target.value },
                  })
                }
                className="h-7 w-12 cursor-pointer rounded border-0 bg-transparent"
              />
            </label>
          </div>

          <button
            type="button"
            onClick={copyConfig}
            className="flex w-full items-center justify-center gap-2 rounded-xl py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] cursor-pointer"
            style={{
              backgroundColor: "var(--app-accent)",
              color: "#FAF0DC",
            }}
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Copied JSON</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Identity JSON</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
