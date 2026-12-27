"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import type { NoteSummary } from "@/lib/notes-loader";

const CommandPalette = dynamic(
  () => import("@/components/CommandPalette").then((m) => m.CommandPalette),
  { ssr: false }
);

/**
 * Defers downloading and hydrating CommandPalette until the browser is idle
 * or the user invokes Ctrl/Cmd+K or clicks the palette trigger button.
 */
export function LazyCommandPalette({ notes }: { notes: NoteSummary[] }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (ready) return;

    const triggerNow = () => setReady(true);

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setReady(true);
        window.setTimeout(() => {
          window.dispatchEvent(new Event("shams:open-palette"));
        }, 60);
      }
    };

    const onOpenCustom = () => {
      setReady(true);
      window.setTimeout(() => {
        window.dispatchEvent(new Event("shams:open-palette"));
      }, 60);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("shams:open-palette", onOpenCustom);

    let cancelIdle: (() => void) | undefined;
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(triggerNow, { timeout: 3000 });
      cancelIdle = () => window.cancelIdleCallback(id);
    } else {
      const timer = globalThis.setTimeout(triggerNow, 1800);
      cancelIdle = () => globalThis.clearTimeout(timer);
    }

    return () => {
      cancelIdle?.();
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("shams:open-palette", onOpenCustom);
    };
  }, [ready]);

  return ready ? <CommandPalette notes={notes} /> : null;
}
