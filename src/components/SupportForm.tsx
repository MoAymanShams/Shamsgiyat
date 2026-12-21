"use client";

import { useCallback, useState } from "react";
import { Check, Info, Loader2, Send } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { ThemedSelect } from "@/components/ThemedSelect";
import { TurnstileWidget } from "@/components/TurnstileWidget";
import { getLocalizedApp, SHAMS_APPS } from "@/data/apps";

interface SupportFormProps {
  compact?: boolean;
  layout?: "stacked" | "split";
  selectedAppId?: string;
  onAppChange?: (appId: string) => void;
}

export function SupportForm({
  compact = false,
  layout = "stacked",
  selectedAppId,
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
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ticketId, setTicketId] = useState<string | null>(null);

  const handleTurnstileToken = useCallback((token: string) => {
    setTurnstileToken(token);
  }, []);

  const [prevSelectedAppId, setPrevSelectedAppId] = useState(selectedAppId);
  if (selectedAppId !== prevSelectedAppId) {
    setPrevSelectedAppId(selectedAppId);
    if (selectedAppId) {
      const idx = appEntries.findIndex((a) => a.id === selectedAppId);
      if (idx >= 0) setAppIndex(idx);
    }
  }

  const msgType = typeOptions[typeIndex] ?? typeOptions[0];
  const selectedAppEntry = appEntries[appIndex] ?? appEntries[0];
  const selectedApp = selectedAppEntry.name;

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

    setSending(true);
    setError(null);

    try {
      const res = await fetch("/api/support", {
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
      });
      const data = (await res.json()) as {
        ok?: boolean;
        ticketId?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Failed to send message.");
      }
      setTicketId(data.ticketId ?? "SHM-OK");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      setError(
        msg ||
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
      <div className="rounded-2xl border border-hairline bg-card p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-terracotta text-cream">
            <Check className="h-5 w-5" />
          </div>
          <span className="font-mono text-xs text-terracotta font-bold">
            #{ticketId}
          </span>
        </div>
        <h3 className="font-serif text-2xl font-medium text-ink">
          {isAr ? "تم استلام رسالتك بنجاح" : "Message Received"}
        </h3>
        <p className="text-sm text-ink-2 leading-relaxed">
          {isAr
            ? `شكراً يا ${name} — تم تسجيل (${msgType}) بخصوص (${selectedApp}) برقم مرجعي #${ticketId}. سنرد عليك على ${email} خلال 24–48 ساعة.`
            : `Thank you, ${name}. Your ${msgType} regarding ${selectedApp} was logged under #${ticketId}. We will reply to ${email} within 24–48 hours.`}
        </p>
        <button
          type="button"
          onClick={() => {
            setTicketId(null);
            setSubject("");
            setMessage("");
          }}
          className="rounded-full border border-hairline px-4 py-2 font-mono text-xs text-ink-2 hover:border-terracotta hover:text-terracotta transition-colors cursor-pointer"
        >
          {isAr ? "إرسال رسالة أخرى" : "Send Another Message"}
        </button>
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
      disabled={sending}
      data-cursor="magnetic"
      className={`inline-flex items-center justify-center gap-2.5 rounded-full bg-[var(--btn-primary-bg)] px-6 py-3 font-mono text-xs uppercase tracking-[0.14em] text-[var(--btn-primary-fg)] hover:bg-terracotta transition-colors cursor-pointer disabled:opacity-60 ${
        isSplit ? "w-full" : ""
      }`}
    >
      {sending ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <Send className="h-3.5 w-3.5" />
      )}
      <span>
        {sending
          ? isAr
            ? "جاري الإرسال..."
            : "Sending..."
          : isAr
          ? "إرسال الرسالة"
          : "Send Message"}
      </span>
    </button>
  );

  if (isSplit) {
    return (
      <form
        onSubmit={handleSubmit}
        data-clarity-mask="true"
        className={`rounded-2xl border border-hairline bg-card ${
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
              <p className="flex items-center gap-2 text-xs text-ink-3">
                <Info className="h-3.5 w-3.5 text-terracotta shrink-0" />
                <span>
                  {isAr
                    ? "يُفضل ذكر نظام التشغيل (أندرويد / ويندوز) وإصدار التطبيق لتسريع الحل."
                    : "Including your OS (Android / Windows) and app version helps us resolve issues faster."}
                </span>
              </p>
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
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-xl border border-hairline bg-page px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-3/60 focus:border-terracotta focus:outline-none"
                />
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
      onSubmit={handleSubmit}
      data-clarity-mask="true"
      className={`rounded-2xl border border-hairline bg-card ${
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
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className="w-full rounded-xl border border-hairline bg-page px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-3/60 focus:border-terracotta focus:outline-none"
          />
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
