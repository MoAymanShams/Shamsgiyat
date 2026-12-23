"use client";

import { useRef, useState } from "react";
import {
  ArrowUpRight,
  Ban,
  Check,
  Copy,
  FileCheck2,
  FileText,
  Lock,
  Mail,
  MessageSquare,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { EditorialPageShell } from "@/components/EditorialPageShell";
import { FloatingToast } from "@/components/FloatingToast";
import { LocalizedLink as Link } from "@/components/LocalizedLink";
import { useLanguage } from "@/components/LanguageProvider";
import { copyToClipboard } from "@/lib/clipboard";
import { announce } from "@/lib/announce";
import { SITE_EMAIL } from "@/lib/site";

export default function SecurityPage() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const subjectTemplate = isAr
    ? "[بلاغ أمني] وصف مختصر للمشكلة"
    : "[Security Report] Brief summary";
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState("");
  const timerRef = useRef<number | null>(null);

  const handleCopy = async (key: string, value: string, message: string) => {
    const ok = await copyToClipboard(value);
    if (!ok) return;
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setCopiedKey(key);
    setToastMsg(message);
    announce(message);
    timerRef.current = window.setTimeout(() => {
      setCopiedKey(null);
      timerRef.current = null;
    }, 2000);
  };

  const defenses = isAr
    ? [
        {
          icon: Lock,
          title: "اتصال مشفّر (HTTPS + HSTS)",
          desc: "جميع صفحات الموقع وواجهات التواصل تعمل بتشفير كامل مع ترويسات أمان تمنع التحويل غير الآمن.",
        },
        {
          icon: FileCheck2,
          title: "سلامة الملفات (SHA-256)",
          desc: "يمكنك فحص أي ملف تحميل محلياً في متصفحك للتأكد أنه أصلي ولم يُعدّل قبل التثبيت.",
        },
        {
          icon: ShieldCheck,
          title: "حماية النماذج من الإساءة",
          desc: "نماذج التواصل والاشتراك محمية بـ Cloudflare Turnstile وحدّ معدل الطلبات (Rate Limiting).",
        },
      ]
    : [
        {
          icon: Lock,
          title: "Encrypted Transport (HTTPS + HSTS)",
          desc: "All pages and API routes enforce HTTPS with strict security headers to prevent downgrades.",
        },
        {
          icon: FileCheck2,
          title: "Installer Integrity (SHA-256)",
          desc: "Verify every downloaded .apk or .exe locally in your browser before installing.",
        },
        {
          icon: ShieldCheck,
          title: "Abuse-Protected Forms",
          desc: "Support and newsletter endpoints are guarded by Cloudflare Turnstile and rate limiting.",
        },
      ];

  const neverStored = isAr
    ? [
        "لا حسابات مستخدمين ولا كلمات مرور",
        "لا بطاقات دفع أو بيانات مالية",
        "لا رفع لملفاتك الشخصية إلى خوادمنا",
        "لا تتبع سلوكي خفي داخل التطبيقات",
      ]
    : [
        "No user accounts or passwords",
        "No payment cards or billing records",
        "No uploads of your personal app files",
        "No hidden behavioral tracking in our apps",
      ];

  const covered = isAr
    ? [
        "الموقع الرسمي وصفحة التحقق ونماذج التواصل والاشتراك.",
        "ملفات التثبيت الرسمية لأندرويد (.apk) وويندوز (.exe).",
        "أي خلل يؤثر على خصوصية الزائر أو سلامة الملفات المنشورة.",
      ]
    : [
        "Our official website, verification tool, and contact/newsletter APIs.",
        "Official Android (.apk) and Windows (.exe) release packages.",
        "Issues impacting visitor privacy or installer integrity.",
      ];

  const notCovered = isAr
    ? [
        "النسخ المقلّدة أو المحمّلة من مواقع غير رسمية.",
        "الأعطال العادية أو اقتراحات الميزات (مكانها صفحة الدعم).",
        "هجمات تعطيل الخدمة أو الرسائل المزعجة.",
      ]
    : [
        "Unofficial or modified installers from third-party mirrors.",
        "Regular bugs or feature requests (use the Support page).",
        "Denial-of-service attempts, spam, or social engineering.",
      ];

  return (
    <EditorialPageShell
      index="11"
      eyebrow={isAr ? "الأمان وحماية المستخدم" : "Security & Trust"}
      title={isAr ? "الأمان وسلامة التطبيقات" : "Security & Safety"}
      subtitle={
        isAr
          ? "نظرة شفافة على كيفية حماية موقعنا وتطبيقاتنا، وما لا نخزّنه إطلاقاً، وأبسط طريقة للإبلاغ عن أي مشكلة أمنية."
          : "A transparent look at how we protect our site and apps, what we never store, and how to report a security issue."
      }
    >
      <div className="space-y-12">
        {/* 01 · How we protect the site & downloads */}
        <section className="space-y-4">
          <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-terracotta">
            {isAr
              ? "01 · كيف نحمي بياناتك وموقعنا"
              : "01 · How We Protect Our Site & Downloads"}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {defenses.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  style={{ animationDelay: `${idx * 55}ms` }}
                  className="faq-item-enter rounded-2xl border border-hairline bg-card p-6 space-y-3"
                >
                  <div className="h-10 w-10 rounded-xl bg-terracotta/12 text-terracotta flex items-center justify-center">
                    <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                  </div>
                  <h3 className="font-serif text-xl font-medium text-ink">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm leading-relaxed text-ink-3">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 02 · What we never collect or store */}
        <section className="space-y-4 border-t border-hairline pt-10">
          <div className="space-y-1.5">
            <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-terracotta">
              {isAr
                ? "02 · ما لا نجمعه ولا نخزّنه"
                : "02 · What We Never Collect or Store"}
            </h2>
            <p className="text-sm text-ink-3">
              {isAr
                ? "أفضل حماية للبيانات هي عدم جمعها من الأساس — وهذا هو الوضع الفعلي في تطبيقاتنا."
                : "The strongest protection for sensitive data is never collecting it in the first place."}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {neverStored.map((item, idx) => (
              <div
                key={item}
                style={{ animationDelay: `${60 + idx * 45}ms` }}
                className="faq-item-enter flex items-center gap-2.5 rounded-2xl border border-hairline bg-elevated/45 px-4 py-3.5 text-xs sm:text-sm text-ink-2"
              >
                <Ban
                  className="h-4 w-4 shrink-0 text-terracotta"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 03 · Simplified reporting: Support Form primary + Direct email optional */}
        <section
          style={{ animationDelay: "120ms" }}
          className="faq-item-enter rounded-2xl border border-terracotta/35 bg-card p-6 sm:p-8 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <h2 className="font-serif text-2xl font-medium text-ink">
                {isAr
                  ? "03 · الإبلاغ عن مشكلة أمنية"
                  : "03 · Report a Security Issue"}
              </h2>
              <p className="text-xs sm:text-sm leading-relaxed text-ink-3">
                {isAr
                  ? "الأسرع هو الإبلاغ مباشرة عبر نموذج الدعم وسنراجع رسالتك ونرد عليك خلال 72 ساعة."
                  : "The quickest path is our support form. We review every report personally and reply within 72 hours."}
              </p>
            </div>
            <Link
              href="/support?open=1&type=bug"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[var(--btn-primary-bg)] px-5 py-2.5 font-mono text-xs text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)] transition-colors"
            >
              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {isAr ? "أبلغ عبر نموذج الدعم" : "Report via Support Form"}
              </span>
            </Link>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-hairline pt-4 text-xs text-ink-3">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-terracotta shrink-0" aria-hidden="true" />
                <span>
                  {isAr
                    ? "تفضّل المراسلة المباشرة أو لديك مرفقات؟"
                    : "Prefer email or have attachments?"}
                </span>
                <a
                  href={`mailto:${SITE_EMAIL}?subject=${encodeURIComponent(subjectTemplate)}`}
                  dir="ltr"
                  className="font-mono text-ink hover:text-terracotta transition-colors"
                >
                  {SITE_EMAIL}
                </a>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      "email",
                      SITE_EMAIL,
                      isAr ? "تم نسخ البريد الإلكتروني" : "Email address copied"
                    )
                  }
                  aria-label={isAr ? "نسخ البريد الإلكتروني" : "Copy email"}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-hairline bg-page text-ink-2 hover:border-terracotta hover:text-terracotta transition-colors cursor-pointer"
                >
                  {copiedKey === "email" ? (
                    <Check className="h-3 w-3 text-terracotta" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                </button>
              </div>
              <p className="text-[11px] text-terracotta/90">
                {isAr
                  ? "ملاحظة: هذا البريد معطّل مؤقتاً — يرجى استخدام نموذج الدعم أعلاه لضمان وصول بلاغك."
                  : "Note: This email inbox is temporarily inactive — please use the support form above so we receive your report."}
              </p>
            </div>

            <a
              href="/.well-known/security.txt"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-[11px] text-ink-2 hover:text-terracotta transition-colors shrink-0"
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span dir="ltr">security.txt</span>
            </a>
          </div>
        </section>

        {/* 04 · Safe Harbor + Scope */}
        <section className="space-y-5 border-t border-hairline pt-10">
          <div className="faq-item-enter rounded-2xl border border-hairline bg-elevated/45 p-5 sm:p-6 space-y-2">
            <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-terracotta">
              {isAr
                ? "04 · تعهّد حُسن النية (Safe Harbor)"
                : "04 · Good-Faith Safe Harbor"}
            </h2>
            <p className="text-xs sm:text-sm leading-relaxed text-ink-2 max-w-3xl">
              {isAr
                ? "نحن نشجّع الإبلاغ المسؤول. إذا اختبرت الموقع أو التطبيقات بحُسن نية، وتجنبت الوصول لبيانات الآخرين أو تعطيل الخدمة، وأبلغتنا بسرّية لمنحنا وقتاً لإصلاح المشكلة، فنحن نقدّر تعاونك ولن نتخذ أي إجراء ضدك."
                : "We welcome good-faith security research. If you avoid accessing other people's data or disrupting service and disclose findings privately so we can ship a fix, we consider your testing authorized and appreciate your help."}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="faq-item-enter rounded-2xl border border-hairline bg-card p-6 space-y-4">
              <div className="flex items-center gap-2 text-terracotta">
                <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <h3 className="font-serif text-xl font-medium text-ink">
                  {isAr ? "بلاغات نراجعها هنا" : "What We Review Here"}
                </h3>
              </div>
              <ul className="space-y-2.5 text-xs sm:text-sm leading-relaxed text-ink-2">
                {covered.map((rule) => (
                  <li key={rule} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 rounded-full bg-terracotta shrink-0"
                    />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div
              style={{ animationDelay: "55ms" }}
              className="faq-item-enter rounded-2xl border border-hairline bg-card p-6 space-y-4"
            >
              <div className="flex items-center gap-2 text-ink-2">
                <ShieldAlert
                  className="h-4 w-4 shrink-0 text-terracotta"
                  aria-hidden="true"
                />
                <h3 className="font-serif text-xl font-medium text-ink">
                  {isAr ? "خارج هذه الصفحة" : "Handled Elsewhere"}
                </h3>
              </div>
              <ul className="space-y-2.5 text-xs sm:text-sm leading-relaxed text-ink-3">
                {notCovered.map((rule) => (
                  <li key={rule} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 rounded-full bg-ink-3/60 shrink-0"
                    />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Quick Links */}
        <div
          style={{ animationDelay: "220ms" }}
          className="faq-item-enter flex flex-wrap gap-3 border-t border-hairline pt-6"
        >
          <Link
            href="/verify"
            className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-card px-4 py-2 font-mono text-xs text-ink hover:border-terracotta hover:text-terracotta transition-colors"
          >
            <span>
              {isAr
                ? "فحص ملف تحميل الآن (SHA-256)"
                : "Verify a Download (SHA-256)"}
            </span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <Link
            href="/privacy"
            className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-card px-4 py-2 font-mono text-xs text-ink-2 hover:border-terracotta hover:text-terracotta transition-colors"
          >
            <span>{isAr ? "سياسة الخصوصية" : "Privacy Policy"}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <Link
            href="/changelog"
            className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-card px-4 py-2 font-mono text-xs text-ink-2 hover:border-terracotta hover:text-terracotta transition-colors"
          >
            <span>{isAr ? "سجل التحديثات" : "Release Changelog"}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <FloatingToast open={copiedKey !== null}>
        <Check
          className="h-3.5 w-3.5 shrink-0 text-terracotta"
          aria-hidden="true"
        />
        <span>{toastMsg}</span>
      </FloatingToast>
    </EditorialPageShell>
  );
}
