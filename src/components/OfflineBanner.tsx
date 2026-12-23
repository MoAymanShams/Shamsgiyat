"use client";

import { useSyncExternalStore } from "react";
import { WifiOff } from "lucide-react";
import { FloatingToast } from "@/components/FloatingToast";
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

  return (
    <FloatingToast open={!isOnline} className="gap-3">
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
    </FloatingToast>
  );
}
