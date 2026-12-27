"use client";

import { useCallback, useEffect, useRef } from "react";
import { Sparkles, X } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { HONEST_COPY } from "@/data/honest-copy";

interface HonestModeBarProps {
  onClose: () => void;
}

/**
 * Replaces visible matching copy inside <main> and <footer> via TreeWalker,
 * storing every original text node value in a WeakMap so restoration is 100% exact.
 * Automatically restores and closes if the language switches.
 */
export function HonestModeBar({ onClose }: HonestModeBarProps) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const initialLangRef = useRef(lang);
  const originalsRef = useRef<WeakMap<Text, string>>(new WeakMap());
  const touchedRef = useRef<Text[]>([]);

  const restoreAll = useCallback(() => {
    for (const node of touchedRef.current) {
      const orig = originalsRef.current.get(node);
      if (orig !== undefined && node.isConnected) {
        node.nodeValue = orig;
      }
    }
    touchedRef.current = [];
  }, []);

  useEffect(() => {
    const pairs = HONEST_COPY[lang];
    const roots = Array.from(document.querySelectorAll("main, footer"));
    const touched: Text[] = [];
    const map = originalsRef.current;

    for (const root of roots) {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let current = walker.nextNode();
      while (current) {
        const textNode = current as Text;
        const raw = textNode.nodeValue ?? "";
        const trimmed = raw.trim();
        if (trimmed) {
          const hit = pairs.find((p) => p.match === trimmed);
          if (hit) {
            map.set(textNode, raw);
            touched.push(textNode);
            textNode.nodeValue = raw.replace(trimmed, hit.replace);
          }
        }
        current = walker.nextNode();
      }
    }
    touchedRef.current = touched;

    return () => {
      for (const node of touched) {
        const orig = map.get(node);
        if (orig !== undefined && node.isConnected) {
          node.nodeValue = orig;
        }
      }
      touchedRef.current = [];
    };
  }, [lang]);

  // If the user switches language while Honest Mode is active, close cleanly
  useEffect(() => {
    if (lang !== initialLangRef.current) {
      restoreAll();
      onClose();
    }
  }, [lang, onClose, restoreAll]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-20 left-1/2 -translate-x-1/2 z-[75] flex items-center gap-3 rounded-full border border-terracotta/40 bg-page/95 backdrop-blur-md px-4 py-2 shadow-lg"
    >
      <Sparkles className="h-3.5 w-3.5 text-terracotta shrink-0" aria-hidden="true" />
      <span className="font-mono text-[11px] text-ink whitespace-nowrap">
        {isAr ? "وضع الصراحة: شغّال" : "Honest Mode: ON"}
      </span>
      <button
        type="button"
        onClick={() => {
          restoreAll();
          onClose();
        }}
        className="inline-flex items-center gap-1 rounded-full bg-terracotta/14 px-2.5 py-1 font-mono text-[10px] text-terracotta hover:bg-terracotta/25 transition-colors cursor-pointer whitespace-nowrap"
      >
        <span>{isAr ? "ارجع للدبلوماسية" : "Back to PR"}</span>
        <X className="h-3 w-3" aria-hidden="true" />
      </button>
    </div>
  );
}
