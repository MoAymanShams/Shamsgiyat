"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { emitSecret, type SecretEventDetail } from "@/lib/secrets";

const SecretPlayground = dynamic(
  () =>
    import("@/components/secrets/SecretPlayground").then(
      (m) => m.SecretPlayground
    ),
  { ssr: false }
);

/**
 * Zero-cost listener mounted in root layout.
 * Normal visitors never download SecretPlayground unless they trigger a secret.
 */
export function SecretPlaygroundHost() {
  const [booted, setBooted] = useState(false);
  const [initialEvent, setInitialEvent] = useState<{
    action: "open" | "toggle";
    detail: SecretEventDetail;
  } | null>(null);

  useEffect(() => {
    const boot = (action: "open" | "toggle", detail?: SecretEventDetail) => {
      if (!detail?.id) return;
      if (!booted) {
        setInitialEvent({ action, detail });
        setBooted(true);
      }
    };

    const onOpen = (e: Event) =>
      boot("open", (e as CustomEvent<SecretEventDetail>).detail);
    const onToggle = (e: Event) =>
      boot("toggle", (e as CustomEvent<SecretEventDetail>).detail);

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;
      if (isTyping) return;

      // Alt + Shift + X -> TOP SECRET
      if (e.altKey && e.shiftKey && e.key.toLowerCase() === "x") {
        e.preventDefault();
        emitSecret("open", "top-secret", "hotkey");
        return;
      }
      // Alt + H -> Honest Mode
      if (e.altKey && !e.shiftKey && !e.ctrlKey && e.key.toLowerCase() === "h") {
        e.preventDefault();
        emitSecret("toggle", "honest", "hotkey");
      }
    };

    window.addEventListener("shams:secret-open", onOpen);
    window.addEventListener("shams:secret-toggle", onToggle);
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("shams:secret-open", onOpen);
      window.removeEventListener("shams:secret-toggle", onToggle);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [booted]);

  if (!booted) return null;
  return <SecretPlayground initialEvent={initialEvent} />;
}
