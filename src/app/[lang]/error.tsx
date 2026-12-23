"use client";

import { LocalizedLink as Link } from "@/components/LocalizedLink";
import { RotateCcw } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";

  return (
    <main
      id="main-content"
      className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-page px-6 py-20 text-center text-ink"
    >
      {/* Unified ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 56% 48% at 50% 38%, var(--nf-glow-core) 0%, var(--nf-glow-mid) 34%, transparent 72%)",
        }}
      />

      {/* Full-bleed drifted orbital geometry */}
      <svg
        viewBox="0 0 1440 820"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <g fill="none">
          <ellipse
            cx="720"
            cy="355"
            rx="460"
            ry="150"
            transform="rotate(-9 720 355)"
            stroke="var(--nf-orbit)"
            strokeWidth="1.15"
            strokeDasharray="6 8"
          />
          <ellipse
            cx="720"
            cy="355"
            rx="340"
            ry="112"
            transform="rotate(6 720 355)"
            stroke="var(--nf-orbit-soft)"
            strokeWidth="1"
          />
        </g>
        <circle cx="945" cy="232" r="5" fill="var(--nf-accent)" fillOpacity="0.82" />
        <circle cx="945" cy="232" r="13" fill="none" stroke="var(--nf-orbit)" strokeWidth="1" strokeDasharray="2 4" />
      </svg>

      <div className="relative z-10 max-w-xl">
        <p
          className="nf-fade-up font-mono text-[11px] uppercase tracking-[0.34em] text-terracotta"
          style={{ animationDelay: "80ms" }}
        >
          {isAr ? "انقطاع الإشارة" : "SIGNAL INTERRUPTED"}
        </p>

        <div
          dir="ltr"
          className="nf-fade-up my-3 font-light leading-[0.82] tracking-[-0.04em] text-ink/90"
          style={{
            fontFamily: "var(--font-thmanyah-display), Georgia, serif",
            fontSize: "clamp(6rem, 17vw, 13.5rem)",
            animationDelay: "160ms",
          }}
        >
          500
        </div>

        <h1
          className={`nf-fade-up font-serif font-medium text-ink [text-wrap:balance] ${
            isAr
              ? "text-3xl leading-[1.24] sm:text-5xl"
              : "text-3xl leading-[1.12] tracking-[-0.015em] sm:text-[3.05rem]"
          }`}
          style={{ animationDelay: "260ms" }}
        >
          {isAr ? "انحراف مؤقت في المدار" : "Temporary orbital drift"}
        </h1>

        <p
          className="nf-fade-up mx-auto mt-4 max-w-md text-sm leading-relaxed text-ink-2 sm:text-base [text-wrap:balance]"
          style={{ animationDelay: "360ms" }}
        >
          {isAr
            ? "حدث خطأ غير متوقع أثناء تحميل هذه الواجهة. يمكنك إعادة ضبط المسار والمحاولة مجدداً."
            : "An unexpected glitch interrupted this instrument. Recalibrate and try again."}
        </p>

        {error.digest && (
          <p
            className="nf-fade-in mt-4 font-mono text-[11px] text-ink-3"
            style={{ animationDelay: "420ms" }}
          >
            {isAr ? "مرجع الخطأ:" : "Reference:"} {error.digest}
          </p>
        )}

        <div
          className="nf-fade-up mt-9 flex flex-wrap items-center justify-center gap-3.5"
          style={{ animationDelay: "460ms" }}
        >
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--btn-primary-bg)] px-7 py-3 text-sm font-medium text-[var(--btn-primary-fg)] shadow-lg transition-opacity hover:opacity-90 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {isAr ? "إعادة المحاولة" : "Recalibrate"}
          </button>

          <Link
            href="/"
            className="inline-flex items-center rounded-full border border-hairline bg-page/75 backdrop-blur-sm px-7 py-3 text-sm font-medium text-ink-2 transition-colors hover:border-terracotta hover:text-terracotta"
          >
            {isAr ? "العودة للرئيسية" : "Back to home"}
          </Link>
        </div>
      </div>
    </main>
  );
}
