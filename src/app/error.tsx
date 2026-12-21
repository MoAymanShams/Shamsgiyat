"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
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
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-page px-6 py-24 text-center text-ink"
    >
      <div className="relative z-10 max-w-xl rounded-3xl border border-hairline bg-card p-10 backdrop-blur-sm sm:p-14">
        <div className="mx-auto mb-6 flex h-12 w-12 items-center justify-center rounded-full border border-hairline bg-elevated text-terracotta">
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
        </div>

        <p className="font-mono text-xs uppercase tracking-[0.22em] text-terracotta">
          {isAr ? "حدث خطأ غير متوقع" : "Unexpected Error"}
        </p>

        <h1 className="mt-4 font-serif text-4xl font-medium tracking-tight text-ink sm:text-5xl">
          {isAr ? "تعذّر عرض هذه الصفحة" : "We couldn’t render this page"}
        </h1>

        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-ink-2 sm:text-base">
          {isAr
            ? "حدثت مشكلة مؤقتة أثناء التحميل. جرّب إعادة المحاولة أو العودة إلى الصفحة الرئيسية."
            : "A temporary issue interrupted loading. Try again or return to the homepage."}
        </p>

        {error.digest && (
          <p className="mt-4 font-mono text-[11px] text-ink-3">
            {isAr ? "مرجع الخطأ:" : "Reference:"} {error.digest}
          </p>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--btn-primary-bg)] px-6 py-3 text-sm font-medium text-[var(--btn-primary-fg)] transition-opacity hover:opacity-90"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {isAr ? "إعادة المحاولة" : "Try again"}
          </button>

          <Link
            href="/"
            className="inline-flex items-center rounded-full border border-hairline bg-elevated px-6 py-3 text-sm font-medium text-ink transition-colors hover:border-terracotta hover:text-terracotta"
          >
            {isAr ? "الرئيسية" : "Home"}
          </Link>
        </div>
      </div>
    </main>
  );
}
