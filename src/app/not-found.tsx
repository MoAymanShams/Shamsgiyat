"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Compass } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

export default function NotFound() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const BackIcon = isAr ? ArrowRight : ArrowLeft;

  return (
    <main
      id="main-content"
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-page px-6 py-24 text-center text-ink"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 h-[420px] w-[420px] -translate-x-1/2 rounded-full opacity-20 blur-3xl"
        style={{ background: "radial-gradient(circle, #dc6b41 0%, transparent 70%)" }}
      />

      <div className="relative z-10 max-w-xl rounded-3xl border border-hairline bg-card p-10 backdrop-blur-sm sm:p-14">
        <div className="mx-auto mb-6 flex h-12 w-12 items-center justify-center rounded-full border border-hairline bg-elevated text-terracotta">
          <Compass className="h-5 w-5" aria-hidden="true" />
        </div>

        <p className="font-mono text-xs uppercase tracking-[0.22em] text-terracotta">
          {isAr ? "خطأ 404" : "Error 404"}
        </p>

        <h1 className="mt-4 font-serif text-4xl font-medium tracking-tight text-ink sm:text-5xl">
          {isAr ? "هذه الصفحة غير موجودة" : "This page could not be found"}
        </h1>

        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-ink-2 sm:text-base">
          {isAr
            ? "ربما تم نقل الرابط أو حذفه، أو أن العنوان غير صحيح. يمكنك العودة إلى الرئيسية أو تصفح أدوات الاستوديو."
            : "The link may have been moved, removed, or mistyped. Return home or browse our studio instruments."}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-[var(--btn-primary-bg)] px-6 py-3 text-sm font-medium text-[var(--btn-primary-fg)] transition-opacity hover:opacity-90"
          >
            <BackIcon className="h-4 w-4" aria-hidden="true" />
            {isAr ? "العودة للرئيسية" : "Back to home"}
          </Link>

          <Link
            href="/support"
            className="inline-flex items-center rounded-full border border-hairline bg-elevated px-6 py-3 text-sm font-medium text-ink transition-colors hover:border-terracotta hover:text-terracotta"
          >
            {isAr ? "تواصل مع الدعم" : "Contact support"}
          </Link>
        </div>
      </div>
    </main>
  );
}
