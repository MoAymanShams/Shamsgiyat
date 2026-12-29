"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  FileCheck2,
  Globe,
  Loader2,
  Save,
  ShieldAlert,
  SlidersHorizontal,
} from "lucide-react";
import { SHAMS_APPS } from "@/data/apps";
import { GeometricMotif } from "@/components/GeometricMotif";
import { useLanguage } from "@/components/LanguageProvider";
import { AutoGrowTextarea } from "@/components/studio/AutoGrowTextarea";
import {
  computeObjectDiff,
  validateDownloadUrl,
} from "@/components/studio/studio-utils";
import type { StudioAppDoc } from "@/components/studio/StudioAppsEditor";

interface StudioAppWizardProps {
  appId: string;
  onBack: () => void;
  onSwitchToAdvanced: () => void;
  onToast: (message: string, isError?: boolean) => void;
  onDirtyChange: (dirty: boolean) => void;
  onSaved: () => void;
}

const SHA256_RE = /^[a-fA-F0-9]{64}$/;

export function StudioAppWizard({
  appId,
  onBack,
  onSwitchToAdvanced,
  onToast,
  onDirtyChange,
  onSaved,
}: StudioAppWizardProps) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const BackIcon = isAr ? ArrowRight : ArrowLeft;
  const NextIcon = isAr ? ArrowLeft : ArrowRight;

  const baseApp = SHAMS_APPS.find((a) => a.id === appId) ?? SHAMS_APPS[0];

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [originalDoc, setOriginalDoc] = useState<StudioAppDoc | null>(null);
  const [doc, setDoc] = useState<StudioAppDoc | null>(null);
  const [dlIdx, setDlIdx] = useState(0);
  const [notesAr, setNotesAr] = useState("");
  const [notesEn, setNotesEn] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hashing, setHashing] = useState(false);
  const [checkingUrl, setCheckingUrl] = useState(false);
  const [urlResult, setUrlResult] = useState<{
    ok: boolean;
    message: string;
    isHtml?: boolean;
  } | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/studio/apps")
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        const found = (data.apps as StudioAppDoc[] | undefined)?.find(
          (a) => a.id === appId
        );
        if (found) {
          setOriginalDoc(found);
          setDoc(JSON.parse(JSON.stringify(found)) as StudioAppDoc);
        }
      })
      .catch(() => {
        if (active) {
          onToast(isAr ? "تعذّر تحميل بيانات التطبيق." : "Failed to load app.", true);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [appId, isAr, onToast]);

  const buildPayload = useCallback((): StudioAppDoc | null => {
    if (!doc) return null;
    const hasNotes = notesAr.trim().length > 0 || notesEn.trim().length > 0;
    if (!hasNotes) return doc;
    return {
      ...doc,
      changelog: [
        {
          version: doc.version.trim(),
          date: doc.releaseDate,
          notesAr: notesAr.trim(),
          notesEn: notesEn.trim(),
        },
        ...doc.changelog,
      ],
    };
  }, [doc, notesAr, notesEn]);

  const isDirty = Boolean(
    originalDoc &&
      doc &&
      (JSON.stringify(doc) !== JSON.stringify(originalDoc) ||
        notesAr.trim().length > 0 ||
        notesEn.trim().length > 0)
  );

  useEffect(() => {
    onDirtyChange(isDirty);
  }, [isDirty, onDirtyChange]);

  const handleHashFile = async (file: File) => {
    if (!doc || typeof crypto === "undefined" || !crypto.subtle) {
      onToast(
        isAr ? "المتصفح لا يدعم حساب SHA-256." : "Web Crypto API unavailable.",
        true
      );
      return;
    }
    setHashing(true);
    try {
      const buffer = await file.arrayBuffer();
      const digest = await crypto.subtle.digest("SHA-256", buffer);
      const hex = Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
      const sizeMb = `${(file.size / (1024 * 1024)).toFixed(1)} MB`;

      setDoc((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          size: sizeMb,
          downloads: prev.downloads.map((item, i) =>
            i === dlIdx ? { ...item, sha256: hex, filename: file.name } : item
          ),
        };
      });
      onToast(
        isAr
          ? `تم حساب البصمة والحجم لـ ${file.name}`
          : `Computed SHA-256 & size for ${file.name}`
      );
    } catch {
      onToast(isAr ? "تعذّر قراءة الملف." : "Could not hash file.", true);
    } finally {
      setHashing(false);
    }
  };

  const handleCheckUrl = async (url: string) => {
    const trimmed = url.trim();
    if (!trimmed) return;
    setCheckingUrl(true);
    setUrlResult(null);
    try {
      const res = await fetch("/api/studio/check-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: trimmed }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setUrlResult({
          ok: false,
          message:
            data.error ||
            (isAr ? `الرابط يرجع خطأ (${data.status ?? "فشل"}).` : `Link returned error (${data.status ?? "failed"}).`),
        });
        return;
      }
      setUrlResult({
        ok: true,
        isHtml: Boolean(data.isHtmlPage),
        message: data.isHtmlPage
          ? isAr
            ? `متاح (HTTP ${data.status}) — صفحة ويب وسيطة HTML`
            : `Reachable (HTTP ${data.status}) — HTML landing page`
          : isAr
          ? `متاح (HTTP ${data.status}) — ملف مباشر للتحميل`
          : `Reachable (HTTP ${data.status}) — direct file`,
      });
    } catch {
      setUrlResult({
        ok: false,
        message: isAr ? "تعذّر الاتصال بالخادم المحلي." : "Local server error.",
      });
    } finally {
      setCheckingUrl(false);
    }
  };

  const handleSave = useCallback(async () => {
    const payload = buildPayload();
    if (!payload || saving) return;

    if (!payload.version.trim()) {
      setStep(1);
      onToast(isAr ? "يرجى إدخال رقم الإصدار." : "Version is required.", true);
      return;
    }

    const badUrl = payload.downloads.some(
      (dl) => validateDownloadUrl(dl.url) === "invalid"
    );
    if (badUrl) {
      setStep(2);
      onToast(isAr ? "يرجى تصحيح رابط التحميل أولاً." : "Fix the invalid URL first.", true);
      return;
    }

    const badHash = payload.downloads.some(
      (dl) => dl.sha256.trim() && !SHA256_RE.test(dl.sha256.trim())
    );
    if (badHash) {
      setStep(2);
      onToast(isAr ? "بصمة SHA-256 غير مكتملة (64 حرفاً)." : "Invalid SHA-256 hash.", true);
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/studio/apps", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        onToast(json.error || (isAr ? "فشل الحفظ." : "Save failed."), true);
        return;
      }
      setOriginalDoc(payload);
      setDoc(payload);
      setNotesAr("");
      setNotesEn("");
      onDirtyChange(false);
      onSaved();
      onToast(
        isAr
          ? `تم نشر بيانات ${baseApp.ar.name} (${payload.version}) بنجاح.`
          : `Saved ${baseApp.name} (${payload.version}) successfully.`
      );
      onBack();
    } catch {
      onToast(isAr ? "خطأ أثناء الحفظ." : "Network error while saving.", true);
    } finally {
      setSaving(false);
    }
  }, [baseApp.ar.name, baseApp.name, buildPayload, isAr, onBack, onDirtyChange, onSaved, onToast, saving]);

  useEffect(() => {
    const onGlobalSave = () => {
      void handleSave();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onBack();
      } else if (e.key === "Enter" && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
        const tag = document.activeElement?.tagName;
        if (tag === "TEXTAREA" || tag === "BUTTON" || tag === "A") return;
        if (step < 3) {
          e.preventDefault();
          setStep((s) => (s === 1 ? 2 : 3));
        }
      }
    };
    window.addEventListener("shams:studio-save", onGlobalSave);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("shams:studio-save", onGlobalSave);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [handleSave, onBack, step]);

  if (loading || !doc || !originalDoc) {
    return (
      <div className="rounded-2xl border border-hairline bg-card p-12 text-center text-sm text-ink-3">
        {isAr ? "جاري تحميل بيانات التطبيق…" : "Loading app release…"}
      </div>
    );
  }

  const activeDl = doc.downloads[dlIdx] ?? null;
  const payload = buildPayload() ?? doc;
  const diffEntries = computeObjectDiff(originalDoc, payload);

  const steps = [
    { n: 1 as const, label: isAr ? "بيانات الإصدار" : "Release Info" },
    { n: 2 as const, label: isAr ? "الملف والرابط" : "File & Link" },
    { n: 3 as const, label: isAr ? "ما الجديد وحفظ" : "Notes & Save" },
  ];

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Top back bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-card px-3.5 py-1.5 font-mono text-[11px] text-ink-2 hover:text-ink transition-colors cursor-pointer"
        >
          <BackIcon className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isAr ? "العودة للنظرة العامة" : "Back to overview"}</span>
        </button>

        <div className="flex items-center gap-2.5">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-hairline bg-card p-1.5"
            style={{ color: baseApp.accentColor }}
          >
            <GeometricMotif variant={baseApp.motif} className="h-full w-full" />
          </span>
          <span className="font-serif text-base font-semibold text-ink">
            {isAr ? baseApp.ar.name : baseApp.name}
          </span>
        </div>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-3 gap-2 rounded-2xl border border-hairline bg-card p-2">
        {steps.map((s) => {
          const active = step === s.n;
          const done = step > s.n;
          return (
            <button
              key={s.n}
              type="button"
              onClick={() => setStep(s.n)}
              className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? "bg-terracotta text-[#FAF0DC]"
                  : done
                  ? "bg-terracotta/12 text-terracotta"
                  : "text-ink-3 hover:text-ink"
              }`}
            >
              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current/30 font-mono text-[10px]">
                {done ? <Check className="h-3 w-3" /> : s.n}
              </span>
              <span className="truncate">{s.label}</span>
            </button>
          );
        })}
      </div>

      {/* Step Card */}
      <div className="rounded-2xl border border-hairline bg-card p-6 sm:p-7 space-y-5 shadow-sm">
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-ink">
                {isAr ? "بيانات الإصدار الجديد" : "New Release Details"}
              </h2>
              <p className="mt-1 text-xs text-ink-3">
                {isAr
                  ? "أدخل رقم الإصدار وتاريخه وحجمه."
                  : "Set the version number, release date, and size."}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <label className="space-y-1.5 text-xs">
                <span className="font-medium text-ink-2">
                  {isAr ? "رقم الإصدار" : "Version"}
                </span>
                <input
                  type="text"
                  dir="ltr"
                  value={doc.version}
                  onChange={(e) => setDoc({ ...doc, version: e.target.value })}
                  className="w-full rounded-xl border border-hairline bg-page px-3.5 py-2.5 font-mono text-sm text-ink focus:border-terracotta focus:outline-none"
                />
              </label>

              <label className="space-y-1.5 text-xs">
                <span className="font-medium text-ink-2">
                  {isAr ? "تاريخ الإصدار" : "Release Date"}
                </span>
                <input
                  type="date"
                  dir="ltr"
                  value={doc.releaseDate}
                  onChange={(e) => setDoc({ ...doc, releaseDate: e.target.value })}
                  className="w-full rounded-xl border border-hairline bg-page px-3.5 py-2.5 font-mono text-sm text-ink focus:border-terracotta focus:outline-none"
                />
              </label>

              <label className="space-y-1.5 text-xs">
                <span className="font-medium text-ink-2">
                  {isAr ? "حجم الحزمة" : "Size"}
                </span>
                <input
                  type="text"
                  dir="ltr"
                  value={doc.size}
                  onChange={(e) => setDoc({ ...doc, size: e.target.value })}
                  className="w-full rounded-xl border border-hairline bg-page px-3.5 py-2.5 font-mono text-sm text-ink focus:border-terracotta focus:outline-none"
                />
              </label>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-ink">
                {isAr ? "الملف والرابط" : "File & Download Link"}
              </h2>
              <p className="mt-1 text-xs text-ink-3">
                {isAr
                  ? "اختر الملف من جهازك لحساب بصمة SHA-256 تلقائياً، ثم ضع رابط التحميل."
                  : "Pick the local installer to compute SHA-256 automatically, then paste the download link."}
              </p>
            </div>

            {doc.downloads.length > 1 && (
              <div className="flex flex-wrap gap-2">
                {doc.downloads.map((dl, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setDlIdx(i);
                      setUrlResult(null);
                    }}
                    className={`rounded-full border px-3 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                      i === dlIdx
                        ? "border-terracotta bg-terracotta/12 text-terracotta"
                        : "border-hairline bg-page text-ink-2 hover:text-ink"
                    }`}
                  >
                    {dl.platform}
                  </button>
                ))}
              </div>
            )}

            {activeDl ? (
              <div className="space-y-4">
                {/* Local SHA-256 Hasher */}
                <label className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-terracotta/45 bg-terracotta/6 p-5 text-center hover:bg-terracotta/10 transition-colors cursor-pointer">
                  {hashing ? (
                    <Loader2 className="h-5 w-5 animate-spin text-terracotta" />
                  ) : (
                    <FileCheck2 className="h-5 w-5 text-terracotta" />
                  )}
                  <span className="text-xs font-semibold text-ink">
                    {hashing
                      ? isAr
                        ? "جاري حساب البصمة محلياً…"
                        : "Computing SHA-256 locally…"
                      : isAr
                      ? "اختر ملف التطبيق لحساب SHA-256 تلقائياً"
                      : "Select app file to compute SHA-256"}
                  </span>
                  <span dir="ltr" className="font-mono text-[10px] text-ink-3">
                    {activeDl.sha256
                      ? `✓ ${activeDl.sha256.slice(0, 20)}…`
                      : activeDl.filename || "APK / EXE / DMG / ZIP"}
                  </span>
                  <input
                    type="file"
                    className="sr-only"
                    disabled={hashing}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      if (file) void handleHashFile(file);
                    }}
                  />
                </label>

                {/* Download URL */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-ink-2">
                      {isAr ? "رابط التحميل" : "Download URL"}
                    </span>
                    <button
                      type="button"
                      disabled={checkingUrl || !activeDl.url.trim()}
                      onClick={() => void handleCheckUrl(activeDl.url)}
                      className="inline-flex items-center gap-1 rounded-full border border-hairline bg-page px-2.5 py-0.5 font-mono text-[10px] text-terracotta hover:border-terracotta/40 disabled:opacity-45 cursor-pointer"
                    >
                      {checkingUrl ? (
                        <Loader2 className="h-2.5 w-2.5 animate-spin" />
                      ) : (
                        <Globe className="h-2.5 w-2.5" />
                      )}
                      <span>{isAr ? "فحص الرابط" : "Check URL"}</span>
                    </button>
                  </div>
                  <input
                    type="url"
                    dir="ltr"
                    placeholder="https://..."
                    value={activeDl.url}
                    onChange={(e) => {
                      setUrlResult(null);
                      setDoc((prev) =>
                        prev
                          ? {
                              ...prev,
                              downloads: prev.downloads.map((item, i) =>
                                i === dlIdx ? { ...item, url: e.target.value } : item
                              ),
                            }
                          : prev
                      );
                    }}
                    className="w-full rounded-xl border border-hairline bg-page px-3.5 py-2.5 font-mono text-xs text-ink focus:border-terracotta focus:outline-none"
                  />
                  {urlResult && (
                    <p
                      className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${
                        urlResult.ok
                          ? urlResult.isHtml
                            ? "text-amber-600"
                            : "text-emerald-600"
                          : "text-[#B83227]"
                      }`}
                    >
                      {urlResult.ok ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      ) : (
                        <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                      )}
                      <span>{urlResult.message}</span>
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-xs text-ink-3">
                {isAr
                  ? "لا توجد حزم تحميل بعد. يمكنك إضافتها من الوضع المتقدم."
                  : "No packages yet. Add one in Advanced Mode."}
              </p>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-ink">
                {isAr ? "ما الجديد في هذا الإصدار؟" : "What's New?"}
              </h2>
              <p className="mt-1 text-xs text-ink-3">
                {isAr
                  ? "اكتب ملاحظات التحديث (اختياري) ثم راجع ملخص التغييرات واضغط حفظ."
                  : "Write optional release notes, review your changes, and save."}
              </p>
            </div>

            <div className="space-y-3">
              <label className="block space-y-1 text-xs">
                <span className="font-medium text-ink-2">
                  {isAr ? "ملاحظات التحديث (عربي)" : "Release Notes (Arabic)"}
                </span>
                <AutoGrowTextarea
                  dir="rtl"
                  minHeightPx={80}
                  value={notesAr}
                  onChange={(e) => setNotesAr(e.target.value)}
                  placeholder="مثال: تحسين السرعة وإصلاح خطأ المزامنة…"
                  className="w-full rounded-xl border border-hairline bg-page px-3.5 py-2.5 text-xs leading-relaxed text-ink focus:border-terracotta focus:outline-none"
                />
              </label>

              <label className="block space-y-1 text-xs">
                <span className="font-medium text-ink-2">
                  {isAr ? "ملاحظات التحديث (إنجليزي)" : "Release Notes (English)"}
                </span>
                <AutoGrowTextarea
                  dir="ltr"
                  minHeightPx={80}
                  value={notesEn}
                  onChange={(e) => setNotesEn(e.target.value)}
                  placeholder="e.g. Improved startup speed and fixed sync bug…"
                  className="w-full rounded-xl border border-hairline bg-page px-3.5 py-2.5 text-xs leading-relaxed text-ink focus:border-terracotta focus:outline-none"
                />
              </label>
            </div>

            <div className="rounded-xl border border-hairline bg-page/70 p-3.5 text-xs space-y-1.5">
              <p className="font-mono text-[10px] font-semibold text-terracotta">
                {isAr ? "ملخص التغييرات" : "Change Summary"} ({diffEntries.length})
              </p>
              {diffEntries.length === 0 ? (
                <p className="text-ink-3">
                  {isAr ? "لا توجد تعديلات بعد." : "No changes yet."}
                </p>
              ) : (
                <ul className="space-y-1 text-[11px] text-ink-2">
                  {diffEntries.slice(0, 6).map((entry, idx) => (
                    <li key={idx} className="truncate">
                      <span dir="ltr" className="font-mono text-ink-3">
                        {entry.path}:
                      </span>{" "}
                      <span className="text-ink">{entry.after}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {/* Wizard Footer Navigation */}
        <div className="flex items-center justify-between gap-3 border-t border-hairline pt-5">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
              className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-page px-4 py-2 font-mono text-xs text-ink-2 hover:text-ink cursor-pointer"
            >
              <BackIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isAr ? "السابق" : "Previous"}</span>
            </button>
          ) : (
            <span />
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s === 1 ? 2 : 3))}
              className="inline-flex items-center gap-1.5 rounded-full bg-terracotta px-5 py-2 font-mono text-xs font-semibold text-[#FAF0DC] hover:opacity-90 transition-opacity cursor-pointer"
            >
              <span>{isAr ? "التالي" : "Next"}</span>
              <NextIcon className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave()}
              className="inline-flex items-center gap-2 rounded-full bg-terracotta px-6 py-2 font-mono text-xs font-semibold text-[#FAF0DC] hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {saving
                  ? isAr
                    ? "جاري الحفظ…"
                    : "Saving…"
                  : isAr
                  ? "حفظ الإصدار"
                  : "Save Release"}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Switch to Advanced link */}
      <div className="text-center">
        <button
          type="button"
          onClick={onSwitchToAdvanced}
          className="inline-flex items-center gap-1.5 font-mono text-[11px] text-ink-3 hover:text-terracotta transition-colors cursor-pointer"
        >
          <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
          <span>
            {isAr
              ? "التبديل للوضع المتقدم لتحرير كل الحقول"
              : "Switch to Advanced Mode to edit all fields"}
          </span>
        </button>
      </div>
    </div>
  );
}
