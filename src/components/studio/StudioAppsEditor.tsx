"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Download,
  ExternalLink,
  FileCheck2,
  FileDown,
  GitCompare,
  Globe,
  GripVertical,
  Loader2,
  Maximize2,
  Plus,
  RotateCcw,
  Save,
  ShieldAlert,
  Trash2,
  Undo2,
} from "lucide-react";
import { SHAMS_APPS, type Platform } from "@/data/apps";
import { GeometricMotif } from "@/components/GeometricMotif";
import { useLanguage } from "@/components/LanguageProvider";
import { copyToClipboard } from "@/lib/clipboard";
import { AutoGrowTextarea } from "@/components/studio/AutoGrowTextarea";
import { StudioAppPreviewModal } from "@/components/studio/StudioAppPreviewModal";
import { StudioConfirmModal } from "@/components/studio/StudioConfirmModal";
import { StudioDiffModal } from "@/components/studio/StudioDiffModal";
import { StudioMoreMenu } from "@/components/studio/StudioMoreMenu";
import {
  clearStudioDraft,
  computeObjectDiff,
  downloadJsonFile,
  moveItem,
  readStudioDraft,
  validateDownloadUrl,
  writeStudioDraft,
} from "@/components/studio/studio-utils";

export interface StudioDownloadItem {
  platform: Platform;
  label: string;
  filename: string;
  url: string;
  sha256: string;
}

export interface StudioChangelogItem {
  version: string;
  date: string;
  notesAr: string;
  notesEn: string;
}

export interface StudioAppDoc {
  id: string;
  version: string;
  releaseDate: string;
  size: string;
  downloads: StudioDownloadItem[];
  changelog: StudioChangelogItem[];
}

const PLATFORMS: Platform[] = [
  "Android",
  "Windows",
  "macOS",
  "Linux",
  "Web",
  "CLI",
];

interface UrlCheckResult {
  ok: boolean;
  status?: number;
  contentType?: string;
  contentLength?: number | null;
  isHtmlPage?: boolean;
  error?: string;
}

const SHA256_RE = /^[a-fA-F0-9]{64}$/;

interface StudioAppsEditorProps {
  initialAppId?: string;
  onToast: (message: string, isError?: boolean) => void;
  onDirtyChange: (dirty: boolean) => void;
  onSaved?: () => void;
}

export function StudioAppsEditor({
  initialAppId,
  onToast,
  onDirtyChange,
  onSaved,
}: StudioAppsEditorProps) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";

  const [docs, setDocs] = useState<StudioAppDoc[]>([]);
  const [selectedId, setSelectedId] = useState<string>(initialAppId ?? "watazawwadu");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [dirty, setDirty] = useState(false);
  const [copiedHashKey, setCopiedHashKey] = useState<string | null>(null);
  const [hashingIdx, setHashingIdx] = useState<number | null>(null);
  const [checkingUrlKey, setCheckingUrlKey] = useState<string | null>(null);
  const [urlChecks, setUrlChecks] = useState<Record<string, UrlCheckResult>>({});
  const [diffOpen, setDiffOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [pendingSwitchId, setPendingSwitchId] = useState<string | null>(null);
  const [mobileListOpen, setMobileListOpen] = useState(false);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [undoStack, setUndoStack] = useState<StudioAppDoc[]>([]);
  const [pendingDraft, setPendingDraft] = useState<StudioAppDoc | null>(null);
  const [savedSnapshots, setSavedSnapshots] = useState<Record<string, string>>({});

  const draftKey = (id: string) => `shams_studio_app_draft_${id}`;

  useEffect(() => {
    onDirtyChange(dirty);
  }, [dirty, onDirtyChange]);

  useEffect(() => {
    let active = true;
    fetch("/api/studio/apps")
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data.apps)) {
          const loaded = data.apps as StudioAppDoc[];
          const snaps: Record<string, string> = {};
          for (const d of loaded) snaps[d.id] = JSON.stringify(d);
          setSavedSnapshots(snaps);
          setDocs(loaded);
          if (loaded.length > 0) {
            const targetId =
              initialAppId && loaded.some((d) => d.id === initialAppId)
                ? initialAppId
                : loaded[0].id;
            setSelectedId(targetId);
            const savedDraft = readStudioDraft<StudioAppDoc>(draftKey(targetId));
            if (savedDraft && JSON.stringify(savedDraft) !== snaps[targetId]) {
              setPendingDraft(savedDraft);
            }
          }
        }
      })
      .catch(() => {
        if (active) {
          onToast(
            isAr ? "تعذّر تحميل بيانات التطبيقات." : "Failed to load app releases.",
            true
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [initialAppId, isAr, onToast]);

  const currentDoc = docs.find((d) => d.id === selectedId) ?? null;
  const baseApp = SHAMS_APPS.find((a) => a.id === selectedId) ?? SHAMS_APPS[0];

  const updateCurrent = (updater: (doc: StudioAppDoc) => StudioAppDoc) => {
    if (!currentDoc) return;
    const next = updater(currentDoc);
    const isNowDirty =
      JSON.stringify(next) !== savedSnapshots[next.id];
    setUndoStack((stack) => [...stack.slice(-14), currentDoc]);
    setDocs((prev) => prev.map((doc) => (doc.id === next.id ? next : doc)));
    setDirty(isNowDirty);
    if (isNowDirty) writeStudioDraft(draftKey(next.id), next);
    else clearStudioDraft(draftKey(next.id));
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prevDoc = undoStack[undoStack.length - 1];
    setUndoStack((stack) => stack.slice(0, -1));
    setDocs((prev) =>
      prev.map((d) => (d.id === prevDoc.id ? prevDoc : d))
    );
    const isNowDirty =
      JSON.stringify(prevDoc) !== savedSnapshots[prevDoc.id];
    setDirty(isNowDirty);
    if (isNowDirty) writeStudioDraft(draftKey(prevDoc.id), prevDoc);
    else clearStudioDraft(draftKey(prevDoc.id));
  };

  const performSwitchApp = (nextId: string, discardChanges: boolean) => {
    if (discardChanges) {
      const snap = savedSnapshots[selectedId];
      if (snap) {
        const restored = JSON.parse(snap) as StudioAppDoc;
        setDocs((prev) => prev.map((d) => (d.id === selectedId ? restored : d)));
      }
      clearStudioDraft(draftKey(selectedId));
      setDirty(false);
    }
    setUndoStack([]);
    setSelectedId(nextId);
    setMobileListOpen(false);
    const nextDraft = readStudioDraft<StudioAppDoc>(draftKey(nextId));
    setPendingDraft(
      nextDraft && JSON.stringify(nextDraft) !== savedSnapshots[nextId]
        ? nextDraft
        : null
    );
  };

  const selectApp = (nextId: string) => {
    if (nextId === selectedId) return;
    if (dirty) {
      setPendingSwitchId(nextId);
      return;
    }
    performSwitchApp(nextId, false);
  };

  const handleDiscard = () => {
    const snap = savedSnapshots[selectedId];
    if (!snap) return;
    const restored = JSON.parse(snap) as StudioAppDoc;
    setDocs((prev) => prev.map((d) => (d.id === selectedId ? restored : d)));
    setUndoStack([]);
    clearStudioDraft(draftKey(selectedId));
    setPendingDraft(null);
    setDirty(false);
    onToast(isAr ? "تم التراجع عن التغييرات غير المحفوظة." : "Unsaved changes discarded.");
  };

  const handleSave = useCallback(async () => {
    if (!currentDoc || saving) return;

    // Inline validation check with scrollIntoView before hitting the API
    if (!currentDoc.version.trim()) {
      document.getElementById("app-field-version")?.scrollIntoView({ behavior: "smooth", block: "center" });
      onToast(isAr ? "يرجى إدخال رقم الإصدار." : "Version is required.", true);
      return;
    }
    const badUrlIdx = currentDoc.downloads.findIndex(
      (dl) => validateDownloadUrl(dl.url) === "invalid"
    );
    if (badUrlIdx !== -1) {
      document.getElementById(`app-dl-url-${badUrlIdx}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      onToast(isAr ? "يوجد رابط تحميل غير صالح — يرجى تصحيحه." : "Invalid download URL found.", true);
      return;
    }
    const badHashIdx = currentDoc.downloads.findIndex(
      (dl) => dl.sha256.trim() && !SHA256_RE.test(dl.sha256.trim())
    );
    if (badHashIdx !== -1) {
      document.getElementById(`app-dl-hash-${badHashIdx}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      onToast(isAr ? "بصمة SHA-256 يجب أن تكون 64 حرفاً سداسياً." : "SHA-256 must be 64 hex characters.", true);
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/studio/apps", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(currentDoc),
      });
      const json = await res.json();
      if (!res.ok) {
        onToast(json.error || (isAr ? "فشل الحفظ." : "Save failed."), true);
        return;
      }
      setSavedSnapshots((prev) => ({
        ...prev,
        [currentDoc.id]: JSON.stringify(currentDoc),
      }));
      clearStudioDraft(draftKey(currentDoc.id));
      setPendingDraft(null);
      setUndoStack([]);
      setDirty(false);
      onSaved?.();
      onToast(
        isAr
          ? `تم حفظ ${baseApp.ar.name} بنجاح.`
          : `Saved ${baseApp.name} successfully.`
      );
    } catch {
      onToast(isAr ? "حدث خطأ أثناء الاتصال بالخادم." : "Network error while saving.", true);
    } finally {
      setSaving(false);
    }
  }, [baseApp.ar.name, baseApp.name, currentDoc, isAr, onSaved, onToast, saving]);

  useEffect(() => {
    const onGlobalSave = () => {
      void handleSave();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.shiftKey && e.key.toLowerCase() === "d") {
        e.preventDefault();
        setDiffOpen((prev) => !prev);
      } else if (mod && !e.shiftKey && e.key.toLowerCase() === "z") {
        const active = document.activeElement?.tagName;
        if (active === "INPUT" || active === "TEXTAREA" || active === "SELECT") {
          return;
        }
        if (undoStack.length > 0) {
          e.preventDefault();
          handleUndo();
        }
      }
    };
    window.addEventListener("shams:studio-save", onGlobalSave);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("shams:studio-save", onGlobalSave);
      window.removeEventListener("keydown", onKeyDown);
    };
  });

  const handleCopyHash = async (key: string, value: string) => {
    const ok = await copyToClipboard(value);
    if (!ok) return;
    setCopiedHashKey(key);
    onToast(isAr ? "تم نسخ بصمة SHA-256." : "SHA-256 checksum copied.");
    window.setTimeout(() => setCopiedHashKey(null), 1600);
  };

  const handleCheckUrl = async (key: string, rawUrl: string) => {
    const trimmed = rawUrl.trim();
    if (!trimmed) return;
    setCheckingUrlKey(key);
    try {
      const res = await fetch("/api/studio/check-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        setUrlChecks((prev) => ({
          ...prev,
          [key]: { ok: false, error: data.error || "Check failed" },
        }));
        onToast(
          isAr ? "تعذّر الوصول للرابط أو تم رفض الفحص." : data.error || "URL check failed.",
          true
        );
        return;
      }
      setUrlChecks((prev) => ({
        ...prev,
        [key]: {
          ok: Boolean(data.ok),
          status: data.status,
          contentType: data.contentType,
          contentLength: data.contentLength ?? null,
          isHtmlPage: Boolean(data.isHtmlPage),
        },
      }));
    } catch {
      setUrlChecks((prev) => ({
        ...prev,
        [key]: {
          ok: false,
          error: isAr ? "خطأ في الاتصال بالخادم المحلي." : "Local server error.",
        },
      }));
    } finally {
      setCheckingUrlKey(null);
    }
  };

  const handleComputeFileHash = async (idx: number, file: File) => {
    if (typeof crypto === "undefined" || !crypto.subtle) {
      onToast(
        isAr
          ? "المتصفح لا يدعم Web Crypto لحساب SHA-256."
          : "Web Crypto API unavailable in this browser.",
        true
      );
      return;
    }
    setHashingIdx(idx);
    try {
      const buffer = await file.arrayBuffer();
      const digest = await crypto.subtle.digest("SHA-256", buffer);
      const hex = Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
      const sizeMb = `${(file.size / (1024 * 1024)).toFixed(1)} MB`;

      updateCurrent((d) => ({
        ...d,
        size: d.size.trim() ? d.size : sizeMb,
        downloads: d.downloads.map((item, i) =>
          i === idx
            ? {
                ...item,
                sha256: hex,
                filename: item.filename.trim() ? item.filename : file.name,
              }
            : item
        ),
      }));
      onToast(
        isAr
          ? `تم حساب بصمة SHA-256 لـ ${file.name} محلياً.`
          : `Computed SHA-256 for ${file.name} locally.`
      );
    } catch {
      onToast(
        isAr ? "تعذّر قراءة الملف لحساب البصمة." : "Could not hash selected file.",
        true
      );
    } finally {
      setHashingIdx(null);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-hairline bg-card p-10 text-center text-sm text-ink-3">
        {isAr ? "جاري تحميل بيانات التطبيقات…" : "Loading app releases…"}
      </div>
    );
  }

  if (!currentDoc) return null;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* App selector sidebar (collapsible on < xl) */}
      <aside className="xl:col-span-3 xl:sticky xl:top-24 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-terracotta">
            {isAr ? "التطبيقات" : "Apps"}
          </p>
          <button
            type="button"
            onClick={() => setMobileListOpen((v) => !v)}
            className="xl:hidden inline-flex items-center gap-1 rounded-full border border-hairline bg-card px-2.5 py-1 font-mono text-[10px] text-ink-2 cursor-pointer"
          >
            <span>{isAr ? baseApp.ar.name : baseApp.name}</span>
            <ChevronDown
              className={`h-3 w-3 transition-transform ${mobileListOpen ? "rotate-180" : ""}`}
              aria-hidden="true"
            />
          </button>
        </div>
        <div className={`space-y-2.5 ${mobileListOpen ? "block" : "hidden xl:block"}`}>
          {SHAMS_APPS.map((app) => {
            const doc = docs.find((d) => d.id === app.id);
            const active = app.id === selectedId;
            return (
              <button
                key={app.id}
                type="button"
                onClick={() => selectApp(app.id)}
                className={`flex w-full items-center gap-3 rounded-2xl border p-3.5 text-start transition-all cursor-pointer ${
                  active
                    ? "border-terracotta bg-terracotta/12 shadow-sm"
                    : "border-hairline bg-card hover:bg-elevated/60"
                }`}
              >
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-hairline bg-page p-1.5"
                  style={{ color: app.accentColor }}
                >
                  <GeometricMotif variant={app.motif} className="h-full w-full" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-serif text-sm font-semibold text-ink">
                    {isAr ? app.ar.name : app.name}
                  </p>
                  <p dir="ltr" className="font-mono text-[10px] text-ink-3">
                    {doc?.version ?? app.version} · {doc?.size ?? app.size}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main Editor */}
      <div className="xl:col-span-6 space-y-6">
        {pendingDraft && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-terracotta/35 bg-card px-4 py-3 text-xs shadow-sm">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-terracotta/25 bg-terracotta/12 text-terracotta">
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span className="text-ink font-medium leading-relaxed">
                {isAr
                  ? "تم العثور على مسودة غير محفوظة من جلسة سابقة لهذا التطبيق."
                  : "Found an unsaved draft from a previous session for this app."}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setUndoStack((stack) => [...stack.slice(-14), currentDoc]);
                  setDocs((prev) =>
                    prev.map((d) => (d.id === pendingDraft.id ? pendingDraft : d))
                  );
                  setDirty(true);
                  setPendingDraft(null);
                  onToast(isAr ? "تمت استعادة المسودة." : "Draft restored.");
                }}
                className="rounded-full bg-terracotta px-3.5 py-1.5 font-mono text-[11px] font-semibold text-[#FAF0DC] hover:opacity-90 transition-opacity cursor-pointer"
              >
                {isAr ? "استعادة المسودة" : "Restore Draft"}
              </button>
              <button
                type="button"
                onClick={() => {
                  clearStudioDraft(draftKey(currentDoc.id));
                  setPendingDraft(null);
                }}
                className="rounded-full border border-hairline bg-page px-3.5 py-1.5 font-mono text-[11px] text-ink-2 hover:text-ink transition-colors cursor-pointer"
              >
                {isAr ? "تجاهل" : "Ignore"}
              </button>
            </div>
          </div>
        )}

        <div className="rounded-2xl border border-hairline bg-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-ink">
                {isAr ? baseApp.ar.name : baseApp.name}
              </h2>
              <p dir="ltr" className="font-mono text-[11px] text-ink-3">
                content/apps/{currentDoc.id}.json
              </p>
            </div>
            <div className="flex items-center gap-2">
              <StudioMoreMenu
                hasDot={dirty || undoStack.length > 0}
                items={[
                  {
                    id: "diff",
                    label: isAr ? "مراجعة الفروقات" : "Review Diff",
                    icon: <GitCompare className="h-3.5 w-3.5" aria-hidden="true" />,
                    badge: "Ctrl+Shift+D",
                    onClick: () => setDiffOpen(true),
                  },
                  {
                    id: "undo",
                    label: isAr ? "تراجع خطوة" : "Undo Step",
                    icon: <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />,
                    disabled: undoStack.length === 0,
                    badge: undoStack.length > 0 ? String(undoStack.length) : undefined,
                    onClick: handleUndo,
                  },
                  {
                    id: "export",
                    label: isAr ? "تصدير نسخة JSON" : "Export JSON",
                    icon: <FileDown className="h-3.5 w-3.5" aria-hidden="true" />,
                    onClick: () => {
                      downloadJsonFile(`${currentDoc.id}.json`, currentDoc);
                      onToast(
                        isAr
                          ? `تم تصدير ${currentDoc.id}.json`
                          : `Exported ${currentDoc.id}.json`
                      );
                    },
                  },
                  ...(dirty
                    ? [
                        {
                          id: "discard",
                          label: isAr ? "إلغاء كل التعديلات" : "Discard Changes",
                          icon: <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />,
                          danger: true,
                          onClick: handleDiscard,
                        },
                      ]
                    : []),
                ]}
              />
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSave()}
                className="inline-flex items-center gap-2 rounded-full bg-terracotta px-5 py-2 font-mono text-xs font-semibold text-[#FAF0DC] hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {saving
                    ? isAr
                      ? "جاري الحفظ…"
                      : "Saving…"
                    : isAr
                    ? "حفظ التغييرات"
                    : "Save Changes"}
                </span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="space-y-1.5 text-xs">
              <span className="font-medium text-ink-2">
                {isAr ? "رقم الإصدار" : "Version"}
              </span>
              <input
                id="app-field-version"
                type="text"
                dir="ltr"
                value={currentDoc.version}
                onChange={(e) =>
                  updateCurrent((d) => ({ ...d, version: e.target.value }))
                }
                className="w-full rounded-xl border border-hairline bg-page px-3 py-2 font-mono text-xs text-ink focus:border-terracotta focus:outline-none"
              />
            </label>

            <label className="space-y-1.5 text-xs">
              <span className="font-medium text-ink-2">
                {isAr ? "تاريخ الإصدار" : "Release Date"}
              </span>
              <input
                type="date"
                dir="ltr"
                value={currentDoc.releaseDate}
                onChange={(e) =>
                  updateCurrent((d) => ({ ...d, releaseDate: e.target.value }))
                }
                className="w-full rounded-xl border border-hairline bg-page px-3 py-2 font-mono text-xs text-ink focus:border-terracotta focus:outline-none"
              />
            </label>

            <label className="space-y-1.5 text-xs">
              <span className="font-medium text-ink-2">
                {isAr ? "حجم الحزمة" : "Package Size"}
              </span>
              <input
                type="text"
                dir="ltr"
                value={currentDoc.size}
                onChange={(e) =>
                  updateCurrent((d) => ({ ...d, size: e.target.value }))
                }
                className="w-full rounded-xl border border-hairline bg-page px-3 py-2 font-mono text-xs text-ink focus:border-terracotta focus:outline-none"
              />
            </label>
          </div>
        </div>

        {/* Downloads & SHA-256 */}
        <div className="rounded-2xl border border-hairline bg-card p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-serif text-lg font-semibold text-ink">
                {isAr ? "روابط التحميل وبصمات التحقق" : "Downloads & SHA-256"}
              </h3>
              <p className="text-xs text-ink-3">
                {isAr
                  ? "تغذّي أزرار التحميل وصفحة التحقق /verify تلقائياً."
                  : "Syncs automatically with download buttons and /verify."}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                updateCurrent((d) => ({
                  ...d,
                  downloads: [
                    ...d.downloads,
                    {
                      platform: "Android",
                      label: "Android APK (.apk)",
                      filename: "",
                      url: "https://",
                      sha256: "",
                    },
                  ],
                }))
              }
              className="inline-flex items-center gap-1 rounded-full border border-hairline px-3 py-1.5 font-mono text-[11px] text-ink-2 hover:text-terracotta hover:border-terracotta/40 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isAr ? "إضافة حزمة" : "Add Package"}</span>
            </button>
          </div>

          <div className="space-y-3">
            {currentDoc.downloads.map((dl, idx) => {
              const hashValid =
                !dl.sha256.trim() || SHA256_RE.test(dl.sha256.trim());
              const urlStatus = validateDownloadUrl(dl.url);
              const hashKey = `${currentDoc.id}-${idx}`;
              return (
                <div
                  key={idx}
                  className="rounded-xl border border-hairline bg-page/70 p-4 space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <select
                      value={dl.platform}
                      onChange={(e) =>
                        updateCurrent((d) => ({
                          ...d,
                          downloads: d.downloads.map((item, i) =>
                            i === idx
                              ? { ...item, platform: e.target.value as Platform }
                              : item
                          ),
                        }))
                      }
                      className="rounded-lg border border-hairline bg-page px-2.5 py-2 font-mono text-xs text-ink focus:border-terracotta focus:outline-none"
                    >
                      {PLATFORMS.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      dir="ltr"
                      placeholder="Button label"
                      value={dl.label}
                      onChange={(e) =>
                        updateCurrent((d) => ({
                          ...d,
                          downloads: d.downloads.map((item, i) =>
                            i === idx ? { ...item, label: e.target.value } : item
                          ),
                        }))
                      }
                      className="rounded-lg border border-hairline bg-page px-3 py-2 text-xs text-ink focus:border-terracotta focus:outline-none"
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        dir="ltr"
                        placeholder="Filename.apk"
                        value={dl.filename}
                        onChange={(e) =>
                          updateCurrent((d) => ({
                            ...d,
                            downloads: d.downloads.map((item, i) =>
                              i === idx ? { ...item, filename: e.target.value } : item
                            ),
                          }))
                        }
                        className="w-full rounded-lg border border-hairline bg-page px-3 py-2 font-mono text-xs text-ink focus:border-terracotta focus:outline-none"
                      />
                      <button
                        type="button"
                        aria-label={isAr ? "حذف الحزمة" : "Remove package"}
                        onClick={() =>
                          updateCurrent((d) => ({
                            ...d,
                            downloads: d.downloads.filter((_, i) => i !== idx),
                          }))
                        }
                        className="rounded-lg border border-hairline px-2 text-ink-3 hover:text-[#B83227] hover:border-[#B83227]/40 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* URL with live protocol badge, live check & test link */}
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono">
                      <span
                        className={`inline-flex items-center gap-1 ${
                          urlStatus === "https"
                            ? "text-emerald-600"
                            : urlStatus === "invalid"
                            ? "text-[#B83227]"
                            : "text-amber-600"
                        }`}
                      >
                        {urlStatus === "https"
                          ? isAr
                            ? "بروتوكول HTTPS مشفّر"
                            : "Encrypted HTTPS"
                          : urlStatus === "http"
                          ? isAr
                            ? "رابط HTTP غير مشفّر"
                            : "Unencrypted HTTP"
                          : urlStatus === "local"
                          ? isAr
                            ? "مسار محلي / داخلي"
                            : "Local path / anchor"
                          : isAr
                          ? "رابط غير صالح"
                          : "Invalid URL"}
                      </span>
                      {(urlStatus === "https" || urlStatus === "http") && (
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            disabled={checkingUrlKey === hashKey}
                            onClick={() => void handleCheckUrl(hashKey, dl.url)}
                            className="inline-flex items-center gap-1 rounded-full border border-terracotta/35 bg-terracotta/10 px-2 py-0.5 text-terracotta hover:bg-terracotta/18 disabled:opacity-50 transition-colors cursor-pointer"
                          >
                            {checkingUrlKey === hashKey ? (
                              <Loader2 className="h-2.5 w-2.5 animate-spin" aria-hidden="true" />
                            ) : (
                              <Globe className="h-2.5 w-2.5" aria-hidden="true" />
                            )}
                            <span>
                              {checkingUrlKey === hashKey
                                ? isAr
                                  ? "جاري الفحص…"
                                  : "Checking…"
                                : isAr
                                ? "فحص الرابط"
                                : "Check URL"}
                            </span>
                          </button>
                          <a
                            href={dl.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-terracotta hover:underline"
                          >
                            <span>{isAr ? "فتح الرابط" : "Open"}</span>
                            <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                          </a>
                        </div>
                      )}
                    </div>
                    <input
                      id={`app-dl-url-${idx}`}
                      type="url"
                      dir="ltr"
                      placeholder="https://..."
                      value={dl.url}
                      onChange={(e) => {
                        setUrlChecks((prev) => {
                          if (!prev[hashKey]) return prev;
                          const next = { ...prev };
                          delete next[hashKey];
                          return next;
                        });
                        updateCurrent((d) => ({
                          ...d,
                          downloads: d.downloads.map((item, i) =>
                            i === idx ? { ...item, url: e.target.value } : item
                          ),
                        }));
                      }}
                      className={`w-full rounded-lg border bg-page px-3 py-2 font-mono text-xs text-ink focus:outline-none ${
                        urlStatus === "invalid"
                          ? "border-[#B83227]/60"
                          : "border-hairline focus:border-terracotta"
                      }`}
                    />
                    {urlChecks[hashKey] && (
                      <div
                        className={`flex flex-wrap items-center gap-2 rounded-lg border px-2.5 py-1.5 font-mono text-[10px] ${
                          urlChecks[hashKey].ok
                            ? urlChecks[hashKey].isHtmlPage
                              ? "border-amber-600/30 bg-amber-600/8 text-amber-600"
                              : "border-emerald-600/30 bg-emerald-600/8 text-emerald-600"
                            : "border-[#B83227]/35 bg-[#B83227]/8 text-[#B83227]"
                        }`}
                      >
                        {urlChecks[hashKey].ok ? (
                          <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                        ) : (
                          <ShieldAlert className="h-3 w-3 shrink-0" aria-hidden="true" />
                        )}
                        {urlChecks[hashKey].error ? (
                          <span>{urlChecks[hashKey].error}</span>
                        ) : (
                          <>
                            <span dir="ltr">HTTP {urlChecks[hashKey].status}</span>
                            <span>·</span>
                            <span>
                              {urlChecks[hashKey].ok
                                ? urlChecks[hashKey].isHtmlPage
                                  ? isAr
                                    ? "صفحة ويب وسيطة (HTML) وليست ملفاً مباشراً"
                                    : "HTML landing page (not a direct file)"
                                  : isAr
                                  ? "ملف مباشر متاح للتحميل"
                                  : "Direct file reachable"
                                : isAr
                                ? "الرابط يرجع خطأ"
                                : "Endpoint returned an error"}
                            </span>
                            {urlChecks[hashKey].contentLength ? (
                              <>
                                <span>·</span>
                                <span dir="ltr">
                                  {(
                                    (urlChecks[hashKey].contentLength ?? 0) /
                                    (1024 * 1024)
                                  ).toFixed(1)}{" "}
                                  MB
                                </span>
                              </>
                            ) : null}
                          </>
                        )}
                      </div>
                    )}
                  </div>

                  {/* SHA-256 with validator, local file generator & copy button */}
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono">
                      <span className="text-ink-3">SHA-256</span>
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="inline-flex items-center gap-1 rounded-full border border-terracotta/35 bg-terracotta/10 px-2 py-0.5 text-terracotta hover:bg-terracotta/18 transition-colors cursor-pointer">
                          {hashingIdx === idx ? (
                            <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                          ) : (
                            <FileCheck2 className="h-3 w-3" aria-hidden="true" />
                          )}
                          <span>
                            {hashingIdx === idx
                              ? isAr
                                ? "جاري الحساب…"
                                : "Hashing…"
                              : isAr
                              ? "حساب من ملف"
                              : "Hash file"}
                          </span>
                          <input
                            type="file"
                            className="sr-only"
                            disabled={hashingIdx !== null}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              e.target.value = "";
                              if (file) void handleComputeFileHash(idx, file);
                            }}
                          />
                        </label>
                        {dl.sha256.trim() && (
                          <span
                            className={`inline-flex items-center gap-1 ${
                              hashValid ? "text-emerald-600" : "text-[#B83227]"
                            }`}
                          >
                            {hashValid ? (
                              <>
                                <CheckCircle2 className="h-3 w-3" />
                                <span>{isAr ? "صالحة (64 حرف)" : "Valid (64 hex)"}</span>
                              </>
                            ) : (
                              <>
                                <ShieldAlert className="h-3 w-3" />
                                <span>{dl.sha256.trim().length}/64</span>
                              </>
                            )}
                          </span>
                        )}
                        {dl.sha256.trim() && (
                          <button
                            type="button"
                            onClick={() => void handleCopyHash(hashKey, dl.sha256.trim())}
                            className="inline-flex items-center gap-1 text-terracotta hover:underline cursor-pointer"
                          >
                            {copiedHashKey === hashKey ? (
                              <Check className="h-3 w-3" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                            <span>{isAr ? "نسخ" : "Copy"}</span>
                          </button>
                        )}
                      </div>
                    </div>
                    <input
                      id={`app-dl-hash-${idx}`}
                      type="text"
                      dir="ltr"
                      placeholder="64 hex characters (optional)"
                      value={dl.sha256}
                      onChange={(e) =>
                        updateCurrent((d) => ({
                          ...d,
                          downloads: d.downloads.map((item, i) =>
                            i === idx ? { ...item, sha256: e.target.value } : item
                          ),
                        }))
                      }
                      className={`w-full rounded-lg border bg-page px-3 py-2 font-mono text-[11px] text-ink focus:outline-none ${
                        hashValid
                          ? "border-hairline focus:border-terracotta"
                          : "border-[#B83227]/60"
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Changelog */}
        <div className="rounded-2xl border border-hairline bg-card p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-serif text-lg font-semibold text-ink">
                {isAr ? "سجل التغييرات" : "Changelog"}
              </h3>
              <p className="text-xs text-ink-3">
                {isAr
                  ? "يُرتَّب تلقائياً من الأحدث للأقدم عند العرض بالموقع."
                  : "Sorted newest-first automatically on the live site."}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                updateCurrent((d) => ({
                  ...d,
                  changelog: [
                    {
                      version: d.version,
                      date: d.releaseDate,
                      notesAr: "",
                      notesEn: "",
                    },
                    ...d.changelog,
                  ],
                }))
              }
              className="inline-flex items-center gap-1 rounded-full border border-hairline px-3 py-1.5 font-mono text-[11px] text-ink-2 hover:text-terracotta hover:border-terracotta/40 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isAr ? "إصدار جديد" : "New Entry"}</span>
            </button>
          </div>

          <div className="space-y-3">
            {currentDoc.changelog.map((entry, idx) => (
              <div
                key={idx}
                draggable
                onDragStart={() => setDragIdx(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragIdx === null || dragIdx === idx) return;
                  updateCurrent((d) => {
                    const next = [...d.changelog];
                    const [moved] = next.splice(dragIdx, 1);
                    next.splice(idx, 0, moved);
                    return { ...d, changelog: next };
                  });
                  setDragIdx(null);
                }}
                onDragEnd={() => setDragIdx(null)}
                className={`rounded-xl border bg-page/70 p-4 space-y-3 transition-colors ${
                  dragIdx === idx ? "border-terracotta opacity-75" : "border-hairline"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="hidden sm:inline-flex items-center text-ink-3 cursor-grab active:cursor-grabbing"
                    title={isAr ? "اسحب لإعادة الترتيب" : "Drag to reorder"}
                    aria-hidden="true"
                  >
                    <GripVertical className="h-3.5 w-3.5" />
                  </span>
                  <input
                    type="text"
                    dir="ltr"
                    value={entry.version}
                    onChange={(e) =>
                      updateCurrent((d) => ({
                        ...d,
                        changelog: d.changelog.map((c, i) =>
                          i === idx ? { ...c, version: e.target.value } : c
                        ),
                      }))
                    }
                    className="w-28 rounded-lg border border-hairline bg-page px-2.5 py-1.5 font-mono text-xs text-ink focus:border-terracotta focus:outline-none"
                  />
                  <input
                    type="date"
                    dir="ltr"
                    value={entry.date}
                    onChange={(e) =>
                      updateCurrent((d) => ({
                        ...d,
                        changelog: d.changelog.map((c, i) =>
                          i === idx ? { ...c, date: e.target.value } : c
                        ),
                      }))
                    }
                    className="flex-1 rounded-lg border border-hairline bg-page px-2.5 py-1.5 font-mono text-xs text-ink focus:border-terracotta focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={idx === 0}
                    aria-label={isAr ? "تحريك للأعلى" : "Move up"}
                    onClick={() =>
                      updateCurrent((d) => ({
                        ...d,
                        changelog: moveItem(d.changelog, idx, -1),
                      }))
                    }
                    className="rounded-lg border border-hairline p-1.5 text-ink-3 hover:text-ink disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === currentDoc.changelog.length - 1}
                    aria-label={isAr ? "تحريك للأسفل" : "Move down"}
                    onClick={() =>
                      updateCurrent((d) => ({
                        ...d,
                        changelog: moveItem(d.changelog, idx, 1),
                      }))
                    }
                    className="rounded-lg border border-hairline p-1.5 text-ink-3 hover:text-ink disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={isAr ? "حذف السجل" : "Delete entry"}
                    onClick={() =>
                      updateCurrent((d) => ({
                        ...d,
                        changelog: d.changelog.filter((_, i) => i !== idx),
                      }))
                    }
                    className="rounded-lg border border-hairline p-1.5 text-ink-3 hover:text-[#B83227] hover:border-[#B83227]/40 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <AutoGrowTextarea
                  dir="rtl"
                  minHeightPx={76}
                  placeholder="ملاحظات التحديث بالعربية…"
                  value={entry.notesAr}
                  onChange={(e) =>
                    updateCurrent((d) => ({
                      ...d,
                      changelog: d.changelog.map((c, i) =>
                        i === idx ? { ...c, notesAr: e.target.value } : c
                      ),
                    }))
                  }
                  className="w-full rounded-lg border border-hairline bg-page px-3 py-2 text-xs leading-relaxed text-ink focus:border-terracotta focus:outline-none"
                />
                <AutoGrowTextarea
                  dir="ltr"
                  minHeightPx={76}
                  placeholder="Release notes in English…"
                  value={entry.notesEn}
                  onChange={(e) =>
                    updateCurrent((d) => ({
                      ...d,
                      changelog: d.changelog.map((c, i) =>
                        i === idx ? { ...c, notesEn: e.target.value } : c
                      ),
                    }))
                  }
                  className="w-full rounded-lg border border-hairline bg-page px-3 py-2 text-xs leading-relaxed text-ink focus:border-terracotta focus:outline-none"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Rich Mini App Page Preview */}
      <aside className="xl:col-span-3 xl:sticky xl:top-24 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-terracotta">
            {isAr ? "معاينة حيّة" : "Live Preview"}
          </p>
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="inline-flex items-center gap-1 rounded-full border border-hairline bg-card px-2.5 py-0.5 font-mono text-[10px] text-ink-2 hover:text-terracotta hover:border-terracotta/40 transition-colors cursor-pointer"
          >
            <Maximize2 className="h-2.5 w-2.5" aria-hidden="true" />
            <span>{isAr ? "معاينة كاملة" : "Full view"}</span>
          </button>
        </div>
        <div className="rounded-2xl border border-hairline bg-card p-5 space-y-4 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <span
              className="flex h-12 w-12 items-center justify-center rounded-xl border border-hairline bg-page p-2"
              style={{ color: baseApp.accentColor }}
            >
              <GeometricMotif variant={baseApp.motif} className="h-full w-full" />
            </span>
            <span
              dir="ltr"
              className="rounded-full border border-hairline px-2.5 py-0.5 font-mono text-[10px] text-terracotta"
            >
              {currentDoc.version}
            </span>
          </div>

          <div className="space-y-1">
            <h3 className="font-serif text-xl font-semibold text-ink">
              {isAr ? baseApp.ar.name : baseApp.name}
            </h3>
            <p className="text-xs leading-relaxed text-ink-2">
              {isAr ? baseApp.ar.tagline : baseApp.tagline}
            </p>
          </div>

          <div className="flex items-center justify-between border-t border-hairline pt-3 font-mono text-[10px] text-ink-3">
            <span>{currentDoc.size}</span>
            <span>{currentDoc.releaseDate}</span>
          </div>

          {/* Preview Download Buttons */}
          {currentDoc.downloads.length > 0 && (
            <div className="space-y-1.5">
              {currentDoc.downloads.map((dl, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-2 rounded-xl bg-page/80 border border-hairline px-3 py-2 text-[11px] font-medium text-ink"
                >
                  <span className="truncate">{dl.label || dl.platform}</span>
                  <Download className="h-3.5 w-3.5 text-terracotta shrink-0" />
                </div>
              ))}
            </div>
          )}

          {currentDoc.changelog[0] && (
            <div className="rounded-xl bg-elevated/60 p-3 space-y-1">
              <p className="font-mono text-[9px] text-terracotta">
                {currentDoc.changelog[0].version} · {currentDoc.changelog[0].date}
              </p>
              <p className="text-[11px] leading-relaxed text-ink-2">
                {isAr
                  ? currentDoc.changelog[0].notesAr || currentDoc.changelog[0].notesEn
                  : currentDoc.changelog[0].notesEn || currentDoc.changelog[0].notesAr}
              </p>
            </div>
          )}
        </div>
      </aside>

      <StudioDiffModal
        open={diffOpen}
        title={`content/apps/${currentDoc.id}.json`}
        entries={
          diffOpen
            ? computeObjectDiff(
                JSON.parse(savedSnapshots[currentDoc.id] || "{}"),
                currentDoc
              )
            : []
        }
        onClose={() => setDiffOpen(false)}
      />

      <StudioAppPreviewModal
        open={previewOpen}
        app={baseApp}
        doc={currentDoc}
        onClose={() => setPreviewOpen(false)}
      />

      <StudioConfirmModal
        open={pendingSwitchId !== null}
        title={isAr ? "تغييرات غير محفوظة" : "Unsaved Changes"}
        description={
          isAr
            ? "لديك تغييرات غير محفوظة في هذا التطبيق. هل تريد الانتقال وتجاهل التعديلات؟"
            : "You have unsaved changes in this app. Switch and discard them?"
        }
        confirmLabel={isAr ? "تجاهل والانتقال" : "Discard & Switch"}
        danger
        onConfirm={() => {
          const targetId = pendingSwitchId;
          setPendingSwitchId(null);
          if (targetId) performSwitchApp(targetId, true);
        }}
        onCancel={() => setPendingSwitchId(null)}
      />
    </div>
  );
}
