"use client";

import { useEffect, useRef, useState } from "react";
import { ANNOUNCE_EVENT } from "@/lib/announce";

/**
 * Invisible global aria-live region for screen-reader feedback
 * (copy confirmations, language/theme switches, filter results).
 */
export function LiveAnnouncer() {
  const [message, setMessage] = useState("");
  const clearTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const onAnnounce = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (typeof detail !== "string") return;
      // Clear briefly so repeating the same message still triggers screen readers.
      setMessage("");
      window.requestAnimationFrame(() => setMessage(detail));
      if (clearTimerRef.current) window.clearTimeout(clearTimerRef.current);
      clearTimerRef.current = window.setTimeout(() => setMessage(""), 4000);
    };

    window.addEventListener(ANNOUNCE_EVENT, onAnnounce);
    return () => {
      window.removeEventListener(ANNOUNCE_EVENT, onAnnounce);
      if (clearTimerRef.current) window.clearTimeout(clearTimerRef.current);
    };
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="sr-only"
    >
      {message}
    </div>
  );
}
