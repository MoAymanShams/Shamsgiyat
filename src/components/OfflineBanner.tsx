"use client";

import { useSyncExternalStore } from "react";
import { WifiOff } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

function subscribeOnline(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

function getOnlineSnapshot() {
  return navigator.onLine;
}

export function OfflineBanner() {
  const isOnline = useSyncExternalStore(
    subscribeOnline,
    getOnlineSnapshot,
    () => true
  );
  const { lang } = useLanguage();
  const isAr = lang === "ar";

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-1/2 z-[95] -translate-x-1/2 max-w-[calc(100vw-2rem)]"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="inline-flex items-center gap-3 rounded-full border border-terracotta/45 bg-page/92 px-5 py-2.5 text-xs font-medium text-ink shadow-xl backdrop-blur-md">
        <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-terracotta opacity-60" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-terracotta" />
        </span>
        <WifiOff className="h-3.5 w-3.5 shrink-0 text-terracotta" aria-hidden="true" />
        <span className="leading-snug">
          {isAr
            ? "ضاعت الإشارة في ظل كسوف عابر — قد تتعطل بعض الأوامر لحين انجلائه."
            : "Signal lost in a brief eclipse — some actions may pause until it clears."}
        </span>
      </div>
    </div>
  );
}
