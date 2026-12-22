"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          theme?: "light" | "dark" | "auto";
          language?: string;
          callback?: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
        }
      ) => string;
      remove?: (widgetId: string) => void;
    };
  }
}

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";

export function TurnstileWidget({
  onToken,
}: {
  onToken: (token: string) => void;
}) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    if (!SITE_KEY || !containerRef.current) return;

    let cancelled = false;

    const handleLoadError = () => {
      if (cancelled) return;
      setLoadError(true);
      onToken("");
    };

    const renderWidget = () => {
      if (cancelled || !containerRef.current || !window.turnstile) return;
      setLoadError(false);
      if (widgetIdRef.current && window.turnstile.remove) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: SITE_KEY,
        theme: "auto",
        language: lang === "ar" ? "ar" : "en",
        callback: (token) => onToken(token),
        "expired-callback": () => onToken(""),
        "error-callback": () => onToken(""),
      });
    };

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src^="https://challenges.cloudflare.com/turnstile/"]'
    );

    if (window.turnstile) {
      renderWidget();
    } else if (existingScript) {
      existingScript.addEventListener("load", renderWidget, { once: true });
      existingScript.addEventListener("error", handleLoadError, { once: true });
    } else {
      const script = document.createElement("script");
      script.src =
        "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      script.addEventListener("load", renderWidget, { once: true });
      script.addEventListener("error", handleLoadError, { once: true });
      document.head.appendChild(script);
    }

    return () => {
      cancelled = true;
      if (widgetIdRef.current && window.turnstile?.remove) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [lang, onToken]);

  if (!SITE_KEY) return null;

  if (loadError) {
    return (
      <p
        role="alert"
        className="my-2 rounded-xl border border-terracotta/35 bg-elevated px-3.5 py-2.5 text-xs text-ink-2"
      >
        {isAr
          ? "تعذّر تحميل أداة التحقق الأمني. تحقق من الاتصال أو مانع الإعلانات ثم أعد المحاولة."
          : "Security verification failed to load. Check your connection or ad blocker and try again."}
      </p>
    );
  }

  return <div ref={containerRef} className="my-2 min-h-[65px]" />;
}
