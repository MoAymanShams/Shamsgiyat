"use client";

import { useState } from "react";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

export function NewsletterSignup() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle"
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setStatus("loading");
    setErrorMsg(null);

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), website }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Failed to subscribe.");
      }
      setStatus("done");
      setEmail("");
    } catch (err) {
      setStatus("error");
      setErrorMsg(
        err instanceof Error && err.message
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
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            aria-label={isAr ? "البريد الإلكتروني" : "Email address"}
            className="w-full max-w-sm rounded-full border border-hairline bg-page px-4 py-2.5 text-sm text-ink placeholder:text-ink-3/60 focus:border-terracotta focus:outline-none"
          />
          <button
            type="submit"
            disabled={status === "loading"}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--btn-primary-bg)] px-5 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-[var(--btn-primary-fg)] transition-colors hover:bg-terracotta disabled:opacity-60 cursor-pointer"
          >
            {status === "loading" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <ArrowRight className={`h-3.5 w-3.5 ${isAr ? "rotate-180" : ""}`} />
            )}
            <span>{isAr ? "اشتراك" : "Subscribe"}</span>
          </button>
        </form>
      )}

      {status === "error" && errorMsg && (
        <p className="mt-2 font-mono text-xs text-terracotta">{errorMsg}</p>
      )}
    </div>
  );
}
