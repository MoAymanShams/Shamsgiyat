"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { fetchWithTimeout, isAbortError } from "@/lib/api-utils";
import {
  type EmailErrorCode,
  getEmailErrorMessage,
  suggestEmailTypo,
  validateEmailBasic,
} from "@/lib/email-validation";

export function NewsletterSignup() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle"
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const emailSuggestion = suggestEmailTypo(email);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    const clientEmailError = validateEmailBasic(email);
    if (clientEmailError) {
      setStatus("error");
      setErrorMsg(getEmailErrorMessage(clientEmailError, isAr));
      return;
    }

    setStatus("loading");
    setErrorMsg(null);

    try {
      const res = await fetchWithTimeout(
        "/api/newsletter",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim(), website }),
        },
        12000
      );
      const data = (await res.json()) as {
        ok?: boolean;
        code?: EmailErrorCode;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        const localized = getEmailErrorMessage(data.code, isAr);
        throw new Error(localized || data.error || "Failed to subscribe.");
      }
      setStatus("done");
      setEmail("");
    } catch (err) {
      setStatus("error");
      setErrorMsg(
        isAbortError(err)
          ? isAr
            ? "انتهت مهلة الاتصال، تحقق من الإنترنت وحاول مرة أخرى."
            : "Request timed out. Check your connection and try again."
          : err instanceof Error && err.message
            ? err.message
            : isAr
              ? "تعذر الاشتراك، حاول مرة أخرى."
              : "Could not subscribe. Please try again."
      );
    }
  };

  return (
    <div className="rounded-2xl border border-hairline bg-card p-6 sm:p-8">
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-terracotta">
        {isAr ? "نشرة الإصدارات" : "Release Notes Dispatch"}
      </p>
      <h3 className="mt-2 font-serif text-2xl font-medium text-ink">
        {isAr
          ? "كن أول من يعلم بالإصدارات الجديدة"
          : "Hear when we ship new releases"}
      </h3>
      <p className="mt-1.5 max-w-md text-sm text-ink-2">
        {isAr
          ? "رسالة هادئة عند إطلاق تحديث مهم أو أداة جديدة من الاستوديو — بدون إزعاج."
          : "An occasional quiet note when we ship a meaningful update or new tool — zero spam."}
      </p>

      {status === "done" ? (
        <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-terracotta/40 bg-elevated px-4 py-2 font-mono text-xs text-ink">
          <Check className="h-3.5 w-3.5 text-terracotta" />
          {isAr ? "تم الاشتراك بنجاح، شكراً لك." : "Subscribed. Thank you."}
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          data-clarity-mask="true"
          className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center"
        >
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            className="hidden"
            aria-hidden="true"
          />
          <input
            type="email"
            dir="ltr"
            inputMode="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (status === "error") {
                setStatus("idle");
                setErrorMsg(null);
              }
            }}
            placeholder="name@example.com"
            aria-label={isAr ? "البريد الإلكتروني" : "Email address"}
            className="w-full max-w-sm rounded-full border border-hairline bg-page px-4 py-2.5 text-sm text-ink placeholder:text-ink-3/60 focus:border-terracotta focus:outline-none"
          />
          <button
            type="submit"
            disabled={status === "loading"}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--btn-primary-bg)] px-5 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-[var(--btn-primary-fg)] transition-colors hover:bg-[var(--btn-primary-hover)] disabled:opacity-60 cursor-pointer"
          >
            {status === "loading" ? (
              <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
                <span className="nf-breath-sun absolute inset-0 rounded-full bg-cream" />
              </span>
            ) : (
              <ArrowRight className={`h-3.5 w-3.5 ${isAr ? "rotate-180" : ""}`} />
            )}
            <span>
              {status === "loading"
                ? isAr
                  ? "جارٍ إرسال الإشارة…"
                  : "Transmitting…"
                : isAr
                  ? "اشتراك"
                  : "Subscribe"}
            </span>
          </button>
        </form>
      )}

      {emailSuggestion && status !== "done" && (
        <button
          type="button"
          onClick={() => {
            setEmail(emailSuggestion);
            setStatus("idle");
            setErrorMsg(null);
          }}
          className="mt-2 inline-flex items-center gap-1 font-mono text-[11px] text-terracotta hover:underline cursor-pointer"
        >
          <span>
            {isAr ? "هل تقصد" : "Did you mean"}{" "}
            <span dir="ltr">{emailSuggestion}</span>
            {isAr ? "؟" : "?"}
          </span>
        </button>
      )}

      {status === "error" && errorMsg && (
        <p className="mt-2 font-mono text-xs text-terracotta">{errorMsg}</p>
      )}
    </div>
  );
}
