"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LocalizedLink as Link } from "@/components/LocalizedLink";
import { Check, Copy, Lightbulb, Send } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { ThemedSelect } from "@/components/ThemedSelect";
import { TurnstileWidget } from "@/components/TurnstileWidget";
import { getLocalizedApp, SHAMS_APPS } from "@/data/apps";
import { fetchWithTimeout, isAbortError } from "@/lib/api-utils";
import { copyToClipboard } from "@/lib/clipboard";
import { announce } from "@/lib/announce";
import {
  type EmailErrorCode,
  getEmailErrorMessage,
  suggestEmailTypo,
  validateEmailBasic,
} from "@/lib/email-validation";

export interface SupportFaqHint {
  appId: string;
  q: string;
  a: string;
}

const DRAFT_STORAGE_KEY = "shamsgiyat_support_draft_v1";

interface SupportFormProps {
  compact?: boolean;
  layout?: "stacked" | "split";
  selectedAppId?: string;
  initialSubject?: string;
  initialTypeIndex?: number;
  faqItems?: SupportFaqHint[];
  onAppChange?: (appId: string) => void;
}

export function SupportForm({
  compact = false,
  layout = "stacked",
  selectedAppId,
  initialSubject,
  initialTypeIndex,
  faqItems,
  onAppChange,
}: SupportFormProps) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const isSplit = layout === "split";

  const typeOptions = isAr
    ? (["دعم فني / عطل", "اقتراح ميزة جديدة", "تواصل عام"] as const)
    : (["Technical Support", "Feature Suggestion", "General Inquiry"] as const);

  const appEntries = [
    ...SHAMS_APPS.map((a) => ({
      id: a.id,
      name: getLocalizedApp(a, lang).name,
    })),
    {
      id: "general",
      name: isAr ? "عام — الشمس للبرمجيات" : "General — Shamsgiyat",
    },
  ];
  const appNames = appEntries.map((a) => a.name);

  const [typeIndex, setTypeIndex] = useState(0);
  const [appIndex, setAppIndex] = useState(0);
  const [website, setWebsite] = useState("");
  const [subject, setSubject] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [checkedLatest, setCheckedLatest] = useState(false);
  const [checkedFaq, setCheckedFaq] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ticketId, setTicketId] = useState<string | null>(null);
  const [copiedTicket, setCopiedTicket] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  const handleTurnstileToken = useCallback((token: string) => {
    setTurnstileToken(token);
  }, []);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  // Restore non-PII draft (subject & message only) for the main split support form
  useEffect(() => {
    if (!isSplit) return;
    const raf = window.requestAnimationFrame(() => {
      try {
        const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
        if (!raw) return;
        const draft = JSON.parse(raw) as { subject?: string; message?: string };
        if (typeof draft.subject === "string" && draft.subject && !initialSubject) {
          setSubject((prev) => prev || draft.subject || "");
        }
        if (typeof draft.message === "string" && draft.message) {
          setMessage((prev) => prev || draft.message || "");
        }
      } catch {
        // ignore storage errors
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, [isSplit, initialSubject]);

  // Persist non-PII draft smoothly as the user writes
  useEffect(() => {
    if (!isSplit || ticketId) return;
    try {
      if (!subject && !message) {
        window.localStorage.removeItem(DRAFT_STORAGE_KEY);
      } else {
        window.localStorage.setItem(
          DRAFT_STORAGE_KEY,
          JSON.stringify({ subject, message })
        );
      }
    } catch {
      // ignore quota/private-mode errors
    }
  }, [isSplit, subject, message, ticketId]);

  const handleCopyTicket = async () => {
    if (!ticketId) return;
    const ok = await copyToClipboard(`#${ticketId}`);
    if (!ok) return;
    setCopiedTicket(true);
    announce(isAr ? "تم نسخ رقم التذكرة" : "Ticket ID copied");
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedTicket(false), 2000);
  };

  const [prevSelectedAppId, setPrevSelectedAppId] = useState(selectedAppId);
  if (selectedAppId !== prevSelectedAppId) {
    setPrevSelectedAppId(selectedAppId);
    if (selectedAppId) {
      const idx = appEntries.findIndex((a) => a.id === selectedAppId);
      if (idx >= 0) setAppIndex(idx);
    }
  }

  const [prevInitialSubject, setPrevInitialSubject] = useState(initialSubject);
  if (initialSubject !== prevInitialSubject) {
    setPrevInitialSubject(initialSubject);
    if (initialSubject) setSubject(initialSubject);
  }

  const [prevInitialTypeIndex, setPrevInitialTypeIndex] = useState(initialTypeIndex);
  if (initialTypeIndex !== prevInitialTypeIndex) {
    setPrevInitialTypeIndex(initialTypeIndex);
    if (
      typeof initialTypeIndex === "number" &&
      initialTypeIndex >= 0 &&
      initialTypeIndex < typeOptions.length
    ) {
      setTypeIndex(initialTypeIndex);
    }
  }

  const msgType = typeOptions[typeIndex] ?? typeOptions[0];
  const selectedAppEntry = appEntries[appIndex] ?? appEntries[0];
  const selectedApp = selectedAppEntry.name;
  const emailSuggestion = suggestEmailTypo(email);
  const needsChecklist = isSplit && typeIndex === 0;
  const isChecklistComplete = !needsChecklist || (checkedLatest && checkedFaq);

  const liveFaqMatches = useMemo(() => {
    if (!faqItems || faqItems.length === 0) return [];
    const tokens = subject
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length >= 2);
    if (tokens.length === 0) return [];

    const scored = faqItems
      .map((item) => {
        const qLower = item.q.toLowerCase();
        const aLower = item.a.toLowerCase();
        let score = 0;
        for (const token of tokens) {
          if (qLower.includes(token)) score += 3;
          else if (aLower.includes(token)) score += 1;
        }
        if (score > 0 && item.appId === selectedAppEntry.id) {
          score += 1;
        }
        return { item, score };
      })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 2);

    return scored.map((entry) => entry.item);
  }, [faqItems, subject, selectedAppEntry.id]);

  const handleAppSelect = (val: string) => {
    const idx = appNames.indexOf(val);
    if (idx >= 0) {
      setAppIndex(idx);
      onAppChange?.(appEntries[idx].id);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;

    if (!isChecklistComplete) {
      setError(
        isAr
          ? "يرجى تأكيد بنود قائمة التحقق السريعة قبل إرسال البلاغ."
          : "Please confirm both checklist items before submitting a bug report."
      );
      return;
    }

    const clientEmailError = validateEmailBasic(email);
    if (clientEmailError) {
      setError(getEmailErrorMessage(clientEmailError, isAr));
      return;
    }

    setSending(true);
    setError(null);

    try {
      const res = await fetchWithTimeout(
        "/api/support",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: msgType,
            app: selectedApp,
            subject: subject.trim() || undefined,
            name,
            email,
            message,
            website,
            turnstileToken: turnstileToken || undefined,
          }),
        },
        15000
      );
      const data = (await res.json()) as {
        ok?: boolean;
        ticketId?: string;
        code?: EmailErrorCode;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        const localized = getEmailErrorMessage(data.code, isAr);
        throw new Error(localized || data.error || "Failed to send message.");
      }
      setTicketId(data.ticketId ?? "SHM-OK");
      if (isSplit) {
        try {
          window.localStorage.removeItem(DRAFT_STORAGE_KEY);
        } catch {
          // ignore storage errors
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      setError(
        isAbortError(err)
          ? isAr
            ? "انتهت مهلة الاتصال، تحقق من الإنترنت وحاول مرة أخرى."
            : "Request timed out. Check your connection and try again."
          : msg ||
              (isAr
                ? "تعذر إرسال الرسالة، حاول مرة أخرى."
                : "Could not send message. Please try again.")
      );
    } finally {
      setSending(false);
    }
  };

  if (ticketId) {
    return (
      <div className="nf-fade-up relative overflow-hidden rounded-2xl border border-hairline bg-card p-6 sm:p-8 lg:p-10">
        {/* Subtle decorative orbital glow behind confirmation */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 end-0 h-56 w-56 rounded-full opacity-35 blur-3xl"
          style={{ background: "var(--nf-glow-core)" }}
        />

        <div className="relative z-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          {/* Primary confirmation column */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative inline-flex h-12 w-12 items-center justify-center rounded-full bg-terracotta text-cream shadow-lg">
              <span
                aria-hidden="true"
                className="nf-diamond-pulse absolute -inset-2 rounded-full border border-terracotta/40"
              />
              <Check className="h-5 w-5" aria-hidden="true" />
            </div>

            <div className="space-y-2">
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-terracotta">
                {isAr ? "تم التقاط الإشارة" : "SIGNAL RECEIVED"}
              </p>
              <h3 className="font-serif text-3xl font-medium text-ink">
                {isAr ? "تم استلام رسالتك بنجاح" : "Message Received"}
              </h3>
              <p className="max-w-md text-sm leading-relaxed text-ink-2">
                {isAr
                  ? `شكراً لك يا ${name}. وصلت رسالتك إلينا وسنراجعها ونرد عليك في أقرب وقت ممكن.`
                  : `Thank you, ${name}. Your message has arrived and our team will reply shortly.`}
              </p>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setTicketId(null);
                  setSubject("");
                  setMessage("");
                  setCheckedLatest(false);
                  setCheckedFaq(false);
                  setError(null);
                }}
                className="inline-flex items-center rounded-full border border-hairline bg-page/70 px-5 py-2.5 font-mono text-xs text-ink-2 transition-colors hover:border-terracotta hover:text-terracotta cursor-pointer"
              >
                {isAr ? "إرسال رسالة أخرى" : "Send Another Message"}
              </button>
            </div>
          </div>

          {/* Structured receipt metadata column (fixes all BiDi & wrapping issues) */}
          <dl className="lg:col-span-5 divide-y divide-hairline rounded-2xl border border-hairline bg-page/60 px-5 py-2 text-xs backdrop-blur-sm">
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-3">
                {isAr ? "الرقم المرجعي" : "Ticket ID"}
              </dt>
              <dd>
                <button
                  type="button"
                  onClick={handleCopyTicket}
                  aria-label={isAr ? "نسخ الرقم المرجعي" : "Copy ticket ID"}
                  title={
                    copiedTicket
                      ? isAr
                        ? "تم نسخ الرقم المرجعي"
                        : "Copied"
                      : isAr
                        ? "اضغط لنسخ الرقم المرجعي"
                        : "Click to copy"
                  }
                  className="group inline-flex items-center gap-1.5 font-mono font-semibold text-terracotta transition-opacity hover:opacity-85 cursor-pointer"
                >
                  <span dir="ltr">#{ticketId}</span>
                  {copiedTicket ? (
                    <Check
                      className="h-3.5 w-3.5 text-terracotta transition-transform duration-200 scale-110"
                      aria-hidden="true"
                    />
                  ) : (
                    <Copy
                      className="h-3.5 w-3.5 text-ink-3 opacity-70 transition-colors group-hover:text-terracotta group-hover:opacity-100"
                      aria-hidden="true"
                    />
                  )}
                </button>
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-3">
                {isAr ? "التطبيق" : "Application"}
              </dt>
              <dd className="text-ink">{selectedApp}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-3">
                {isAr ? "نوع الرسالة" : "Type"}
              </dt>
              <dd className="text-ink">{msgType}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-3">
                {isAr ? "الرد على" : "Reply to"}
              </dt>
              <dd dir="ltr" className="truncate font-mono text-[11px] text-ink-2">
                {email}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-3">
                {isAr ? "الوقت المتوقع" : "Response ETA"}
              </dt>
              <dd className="text-ink-2">
                {isAr ? "خلال 24–48 ساعة" : "24–48 hours"}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    );
  }

  const honeypot = (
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
  );

  const submitButton = (
    <button
      type="submit"
      disabled={sending || !isChecklistComplete}
      data-cursor="magnetic"
      className={`inline-flex items-center justify-center gap-2.5 rounded-full bg-[var(--btn-primary-bg)] px-6 py-3 font-mono text-xs uppercase tracking-[0.14em] text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[var(--btn-primary-bg)] ${
        isSplit ? "w-full" : ""
      }`}
    >
      {sending ? (
        <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
          <span className="nf-breath-sun absolute inset-0 rounded-full bg-cream" />
        </span>
      ) : (
        <Send className="h-3.5 w-3.5" />
      )}
      <span>
        {sending
          ? isAr
            ? "جارٍ إرسال الإشارة…"
            : "Transmitting…"
          : isAr
          ? "إرسال الرسالة"
          : "Send Message"}
      </span>
    </button>
  );

  if (isSplit) {
    return (
      <form
        key="support-form-split"
        onSubmit={handleSubmit}
        data-clarity-mask="true"
        className={`nf-fade-up rounded-2xl border border-hairline bg-card ${
          compact ? "p-5 sm:p-6" : "p-6 sm:p-8"
        }`}
      >
        {honeypot}
        <div
          className={`grid grid-cols-1 lg:grid-cols-12 ${
            compact ? "gap-5 lg:gap-6" : "gap-6 lg:gap-8"
          }`}
        >
          {/* Start column (Right in RTL): Message content */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <label className="block">
              <span className="block font-mono text-[10px] uppercase mb-1 text-ink-3">
                {isAr ? "عنوان الرسالة (اختياري)" : "Subject (Optional)"}
              </span>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder={
                  isAr
                    ? "مثال: مشكلة في تحميل التلاوات أو اقتراح ميزة..."
                    : "e.g., Issue with offline audio or feature idea..."
                }
                className="w-full rounded-xl border border-hairline bg-page px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-3/60 focus:border-terracotta focus:outline-none"
              />
            </label>

            {liveFaqMatches.length > 0 && (
              <div className="faq-item-enter rounded-xl border border-terracotta/30 bg-page/70 p-3.5 space-y-2.5">
                <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-terracotta">
                  <Lightbulb className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {isAr
                      ? "ربما تجد إجابتك هنا قبل الإرسال:"
                      : "Quick answers that may help before sending:"}
                  </span>
                </p>
                <div className="space-y-2">
                  {liveFaqMatches.map((item) => (
                    <div
                      key={item.q}
                      className="rounded-lg border border-hairline bg-card/80 px-3 py-2 space-y-1"
                    >
                      <p className="text-xs font-medium text-ink">{item.q}</p>
                      <p className="text-xs leading-relaxed text-ink-3">
                        {item.a}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <label className="flex flex-1 flex-col">
              <span className="flex items-center justify-between font-mono text-[10px] uppercase mb-1 text-ink-3">
                <span>
                  {isAr ? "تفاصيل الرسالة" : "Message Details"}{" "}
                  <span className="text-terracotta">*</span>
                </span>
                <span className="tabular-nums text-[10px] text-ink-3/80" dir="ltr">
                  {message.length} / 4000
                </span>
              </span>
              <textarea
                required
                maxLength={4000}
                rows={compact ? 5 : 8}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={
                  isAr
                    ? "اكتب استفسارك، الاقتراح، أو وصف المشكلة بالتفصيل..."
                    : "Share your question, feature idea, or bug details..."
                }
                className={`w-full flex-1 ${
                  compact ? "min-h-[130px]" : "min-h-[200px]"
                } rounded-xl border border-hairline bg-page px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-3/60 focus:border-terracotta focus:outline-none resize-y`}
              />
            </label>

            {typeIndex === 0 && (
              <div
                className={`rounded-xl border p-3.5 space-y-2.5 transition-colors duration-300 ${
                  isChecklistComplete
                    ? "border-terracotta/40 bg-page/70"
                    : "border-hairline bg-page/60"
                }`}
              >
                <p className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-ink-3">
                  <span>
                    {isAr
                      ? "قائمة تحقق إجبارية قبل إرسال البلاغ"
                      : "Required pre-flight checklist"}{" "}
                    <span className="text-terracotta">*</span>
                  </span>
                  <span dir="ltr" className="tabular-nums text-[10px] text-terracotta">
                    {Number(checkedLatest) + Number(checkedFaq)} / 2
                  </span>
                </p>

                <label className="group flex items-start gap-3 text-xs text-ink-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={checkedLatest}
                    onChange={(e) => {
                      setCheckedLatest(e.target.checked);
                      if (error) setError(null);
                    }}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      checkedLatest
                        ? "border-terracotta bg-terracotta text-cream scale-105"
                        : "border-ink-3/40 bg-card group-hover:border-terracotta/70"
                    }`}
                  >
                    <Check
                      className={`h-2.5 w-2.5 transition-transform duration-200 ${
                        checkedLatest ? "scale-100" : "scale-0"
                      }`}
                      strokeWidth={3}
                    />
                  </span>
                  <span className="leading-relaxed">
                    {isAr ? (
                      <>
                        تحققت أنني أستخدم أحدث إصدار من{" "}
                        <Link
                          href="/changelog"
                          className="text-terracotta hover:underline"
                        >
                          سجل التحديثات
                        </Link>
                        .
                      </>
                    ) : (
                      <>
                        I checked that I&rsquo;m on the latest version in the{" "}
                        <Link
                          href="/changelog"
                          className="text-terracotta hover:underline"
                        >
                          Changelog
                        </Link>
                        .
                      </>
                    )}
                  </span>
                </label>

                <label className="group flex items-start gap-3 text-xs text-ink-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={checkedFaq}
                    onChange={(e) => {
                      setCheckedFaq(e.target.checked);
                      if (error) setError(null);
                    }}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      checkedFaq
                        ? "border-terracotta bg-terracotta text-cream scale-105"
                        : "border-ink-3/40 bg-card group-hover:border-terracotta/70"
                    }`}
                  >
                    <Check
                      className={`h-2.5 w-2.5 transition-transform duration-200 ${
                        checkedFaq ? "scale-100" : "scale-0"
                      }`}
                      strokeWidth={3}
                    />
                  </span>
                  <span className="leading-relaxed">
                    {isAr
                      ? "بحثت في الأسئلة الشائعة أعلاه ولم أجد حلاً — وسأذكر نظام التشغيل وإصدار التطبيق."
                      : "I checked the FAQ above and will include my OS and app version."}
                  </span>
                </label>
              </div>
            )}
          </div>

          {/* End column (Left in RTL): Metadata & Submit */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-4 lg:border-s lg:border-hairline lg:ps-8">
            <div className="space-y-4">
              <div>
                <span className="block font-mono text-[10px] uppercase mb-1.5 text-ink-3">
                  {isAr ? "نوع الرسالة" : "Message Type"}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {typeOptions.map((option, idx) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setTypeIndex(idx)}
                      className={`rounded-full px-3 py-1.5 font-mono text-[11px] cursor-pointer transition-colors ${
                        typeIndex === idx
                          ? "bg-terracotta text-cream"
                          : "border border-hairline bg-page text-ink-2 hover:border-terracotta"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              <ThemedSelect
                label={isAr ? "التطبيق" : "Application"}
                value={selectedApp}
                options={appNames}
                onChange={handleAppSelect}
              />

              <label className="block">
                <span className="block font-mono text-[10px] uppercase mb-1 text-ink-3">
                  {isAr ? "الاسم" : "Your Name"}{" "}
                  <span className="text-terracotta">*</span>
                </span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={isAr ? "الاسم الكامل" : "Alex Morgan"}
                  className="w-full rounded-xl border border-hairline bg-page px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-3/60 focus:border-terracotta focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="block font-mono text-[10px] uppercase mb-1 text-ink-3">
                  {isAr ? "البريد الإلكتروني" : "Email Address"}{" "}
                  <span className="text-terracotta">*</span>
                </span>
                <input
                  type="email"
                  dir="ltr"
                  inputMode="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="name@example.com"
                  className="w-full rounded-xl border border-hairline bg-page px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-3/60 focus:border-terracotta focus:outline-none"
                />
                {emailSuggestion && (
                  <button
                    type="button"
                    onClick={() => {
                      setEmail(emailSuggestion);
                      setError(null);
                    }}
                    className="mt-1.5 inline-flex items-center gap-1 font-mono text-[11px] text-terracotta hover:underline cursor-pointer"
                  >
                    <span>
                      {isAr ? "هل تقصد" : "Did you mean"}{" "}
                      <span dir="ltr">{emailSuggestion}</span>
                      {isAr ? "؟" : "?"}
                    </span>
                  </button>
                )}
              </label>
            </div>

            <div className="space-y-2 pt-2">
              <TurnstileWidget onToken={handleTurnstileToken} />
              {error && (
                <p className="font-mono text-xs text-terracotta">{error}</p>
              )}
              {submitButton}
              <p className="text-center font-mono text-[10px] text-ink-3">
                {isAr
                  ? "متوسط الرد خلال 24–48 ساعة"
                  : "Typical response within 24–48 hours"}
              </p>
            </div>
          </div>
        </div>
      </form>
    );
  }

  return (
    <form
      key="support-form-stacked"
      onSubmit={handleSubmit}
      data-clarity-mask="true"
      className={`nf-fade-up rounded-2xl border border-hairline bg-card ${
        compact ? "p-5" : "p-6 sm:p-8"
      } space-y-4`}
    >
      {honeypot}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <ThemedSelect
          label={isAr ? "نوع الرسالة" : "Message Type"}
          value={msgType}
          options={typeOptions}
          onChange={(val) => {
            const idx = (typeOptions as readonly string[]).indexOf(val);
            if (idx >= 0) setTypeIndex(idx);
          }}
        />
        <ThemedSelect
          label={isAr ? "التطبيق" : "Application"}
          value={selectedApp}
          options={appNames}
          onChange={handleAppSelect}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block">
          <span className="block font-mono text-[10px] uppercase mb-1 text-ink-3">
            {isAr ? "الاسم" : "Your Name"}
          </span>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={isAr ? "الاسم الكامل" : "Alex Morgan"}
            className="w-full rounded-xl border border-hairline bg-page px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-3/60 focus:border-terracotta focus:outline-none"
          />
        </label>

        <label className="block">
          <span className="block font-mono text-[10px] uppercase mb-1 text-ink-3">
            {isAr ? "البريد الإلكتروني" : "Email Address"}
          </span>
          <input
            type="email"
            dir="ltr"
            inputMode="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError(null);
            }}
            placeholder="name@example.com"
            className="w-full rounded-xl border border-hairline bg-page px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-3/60 focus:border-terracotta focus:outline-none"
          />
          {emailSuggestion && (
            <button
              type="button"
              onClick={() => {
                setEmail(emailSuggestion);
                setError(null);
              }}
              className="mt-1.5 inline-flex items-center gap-1 font-mono text-[11px] text-terracotta hover:underline cursor-pointer"
            >
              <span>
                {isAr ? "هل تقصد" : "Did you mean"}{" "}
                <span dir="ltr">{emailSuggestion}</span>
                {isAr ? "؟" : "?"}
              </span>
            </button>
          )}
        </label>
      </div>

      <label className="block">
        <span className="block font-mono text-[10px] uppercase mb-1 text-ink-3">
          {isAr ? "تفاصيل الرسالة" : "Details"}
        </span>
        <textarea
          required
          rows={compact ? 3 : 5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={
            isAr
              ? "اكتب استفسارك، الاقتراح، أو وصف المشكلة..."
              : "Share your question, feature idea, or bug details..."
          }
          className="w-full rounded-xl border border-hairline bg-page px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-3/60 focus:border-terracotta focus:outline-none resize-y"
        />
      </label>

      <TurnstileWidget onToken={handleTurnstileToken} />

      {error && <p className="font-mono text-xs text-terracotta">{error}</p>}

      {submitButton}
    </form>
  );
}
