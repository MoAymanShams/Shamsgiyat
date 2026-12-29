"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Globe,
  HelpCircle,
  Moon,
  SlidersHorizontal,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import { LocalizedLink as Link } from "@/components/LocalizedLink";
import { FloatingToast } from "@/components/FloatingToast";
import { useLanguage } from "@/components/LanguageProvider";
import { useStudioTheme } from "@/components/ThemeProvider";
import { StudioAppsEditor } from "@/components/studio/StudioAppsEditor";
import { StudioAppWizard } from "@/components/studio/StudioAppWizard";
import { StudioConfirmModal } from "@/components/studio/StudioConfirmModal";
import { StudioHealthStrip } from "@/components/studio/StudioHealthStrip";
import { StudioNotesEditor } from "@/components/studio/StudioNotesEditor";
import { StudioOverview } from "@/components/studio/StudioOverview";

type StudioMode = "simple" | "advanced";
type StudioView =
  | { kind: "overview" }
  | { kind: "app"; appId: string }
  | { kind: "note"; slug?: string; isNew?: boolean };

const MODE_STORAGE_KEY = "shams_studio_mode";

export function StudioDashboard() {
  const { lang, toggleLang } = useLanguage();
  const { theme, toggleTheme } = useStudioTheme();
  const isAr = lang === "ar";
  const BackIcon = isAr ? ArrowRight : ArrowLeft;

  const [mode, setMode] = useState<StudioMode>(() => {
    if (typeof window === "undefined") return "simple";
    try {
      const saved = window.localStorage.getItem(MODE_STORAGE_KEY);
      return saved === "advanced" ? "advanced" : "simple";
    } catch {
      return "simple";
    }
  });
  const [view, setView] = useState<StudioView>({ kind: "overview" });
  const [guideOpen, setGuideOpen] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [healthKey, setHealthKey] = useState(0);
  const [pendingView, setPendingView] = useState<StudioView | null>(null);
  const [toast, setToast] = useState<{
    open: boolean;
    message: string;
    isError: boolean;
  }>({ open: false, message: "", isError: false });
  const timerRef = useRef<number | null>(null);

  const modeBtnRefs = useRef<Record<StudioMode, HTMLButtonElement | null>>({
    simple: null,
    advanced: null,
  });
  const [pill, setPill] = useState<{
    left: number;
    top: number;
    width: number;
    height: number;
  } | null>(null);
  const [pillReady, setPillReady] = useState(false);

  const showToast = useCallback((message: string, isError = false) => {
    setToast({ open: true, message, isError });
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setToast((prev) => ({ ...prev, open: false }));
      timerRef.current = null;
    }, 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const changeMode = (next: StudioMode) => {
    if (next === mode) return;
    setMode(next);
    try {
      window.localStorage.setItem(MODE_STORAGE_KEY, next);
    } catch {
      // Ignore storage failures
    }
    showToast(
      next === "simple"
        ? isAr
          ? "تم التبديل إلى الوضع البسيط"
          : "Switched to Simple Mode"
        : isAr
        ? "تم التبديل إلى الوضع المتقدم"
        : "Switched to Advanced Mode"
    );
  };

  // Sliding pill for Simple / Advanced mode toggle
  useEffect(() => {
    const updatePill = () => {
      const activeBtn = modeBtnRefs.current[mode];
      if (!activeBtn) return;
      setPill({
        left: activeBtn.offsetLeft,
        top: activeBtn.offsetTop,
        width: activeBtn.offsetWidth,
        height: activeBtn.offsetHeight,
      });
    };
    updatePill();
    const raf = window.requestAnimationFrame(() => setPillReady(true));
    window.addEventListener("resize", updatePill);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", updatePill);
    };
  }, [mode, lang]);

  // Warn before closing/reloading tab with unsaved changes
  useEffect(() => {
    if (!isDirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  // Global Ctrl+S / Cmd+S shortcut dispatches save to active editor
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        window.dispatchEvent(new Event("shams:studio-save"));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const navigateTo = (next: StudioView) => {
    if (isDirty) {
      setPendingView(next);
      return;
    }
    setView(next);
  };

  const handleSaved = useCallback(() => {
    setHealthKey((k) => k + 1);
  }, []);

  return (
    <div className="min-h-screen bg-page text-ink">
      {/* Calm architectural top bar */}
      <header className="sticky top-0 z-30 border-b border-hairline bg-nav backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigateTo({ kind: "overview" })}
              className="flex items-center gap-3 text-start cursor-pointer"
            >
              <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-hairline bg-page overflow-hidden">
                <span className="h-4 w-4 rounded-full bg-terracotta" />
                <span className="absolute bottom-0 inset-x-0 h-2.5 bg-espresso/85" />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-serif text-lg font-semibold leading-none text-ink">
                    {isAr ? "استوديو الشمس" : "Shamsgiyat Studio"}
                  </h1>
                  {view.kind !== "overview" && (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[9px] transition-colors ${
                        isDirty
                          ? "border-terracotta/45 bg-terracotta/12 text-terracotta"
                          : "border-emerald-600/35 bg-emerald-600/12 text-emerald-600"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isDirty ? "bg-terracotta animate-pulse" : "bg-emerald-500"
                        }`}
                      />
                      <span>
                        {isDirty
                          ? isAr
                            ? "غير محفوظ"
                            : "Unsaved"
                          : isAr
                          ? "محفوظ"
                          : "Saved"}
                      </span>
                    </span>
                  )}
                </div>
                <p className="mt-0.5 font-mono text-[10px] text-ink-3">
                  {view.kind === "overview"
                    ? isAr
                      ? "لوحة الإدارة المحلية"
                      : "Local Content Console"
                    : isAr
                    ? "Ctrl+S للحفظ"
                    : "Ctrl+S to save"}
                </p>
              </div>
            </button>
          </div>

          {/* Simple / Advanced sliding pill toggle */}
          <nav
            aria-label={isAr ? "وضع لوحة الإدارة" : "Studio mode"}
            className="relative flex items-center gap-1 rounded-full border border-hairline bg-page/80 p-1"
          >
            {pill && (
              <span
                aria-hidden="true"
                style={{
                  transform: `translate3d(${pill.left}px, ${pill.top}px, 0)`,
                  width: pill.width,
                  height: pill.height,
                  transition: pillReady
                    ? "transform 300ms cubic-bezier(0.22, 1, 0.36, 1), width 300ms cubic-bezier(0.22, 1, 0.36, 1)"
                    : "none",
                }}
                className="pointer-events-none absolute left-0 top-0 rounded-full bg-terracotta shadow-sm"
              />
            )}
            <button
              ref={(el) => {
                modeBtnRefs.current.simple = el;
              }}
              type="button"
              onClick={() => changeMode("simple")}
              className={`relative z-10 inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 font-mono text-[11px] font-medium transition-colors cursor-pointer ${
                mode === "simple" ? "text-[#FAF0DC]" : "text-ink-2 hover:text-ink"
              }`}
            >
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              <span>{isAr ? "بسيط" : "Simple"}</span>
            </button>
            <button
              ref={(el) => {
                modeBtnRefs.current.advanced = el;
              }}
              type="button"
              onClick={() => changeMode("advanced")}
              className={`relative z-10 inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 font-mono text-[11px] font-medium transition-colors cursor-pointer ${
                mode === "advanced" ? "text-[#FAF0DC]" : "text-ink-2 hover:text-ink"
              }`}
            >
              <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
              <span>{isAr ? "متقدم" : "Advanced"}</span>
            </button>
          </nav>

          {/* Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setGuideOpen((o) => !o)}
              aria-expanded={guideOpen}
              className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-page px-3 py-1.5 font-mono text-[11px] text-ink-2 hover:text-terracotta hover:border-terracotta/40 transition-colors cursor-pointer"
            >
              <HelpCircle className="h-3.5 w-3.5 text-terracotta" aria-hidden="true" />
              <span className="hidden sm:inline">{isAr ? "دليل" : "Guide"}</span>
            </button>

            <button
              type="button"
              onClick={toggleLang}
              aria-label={isAr ? "Switch to English" : "التبديل إلى العربية"}
              className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-page px-3 py-1.5 font-mono text-[11px] text-ink-2 hover:text-terracotta hover:border-terracotta/40 transition-colors cursor-pointer"
            >
              <Globe className="h-3.5 w-3.5 text-terracotta" aria-hidden="true" />
              <span>{isAr ? "EN" : "عربي"}</span>
            </button>

            <button
              type="button"
              onClick={(e) => toggleTheme({ x: e.clientX, y: e.clientY })}
              aria-label={isAr ? "تبديل الثيم" : "Toggle theme"}
              className="inline-flex items-center justify-center rounded-full border border-hairline bg-page p-2 text-terracotta hover:border-terracotta/40 transition-colors cursor-pointer"
            >
              {theme === "daylight" ? (
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-page px-3 py-1.5 font-mono text-[11px] text-ink-2 hover:text-ink transition-colors"
            >
              <BackIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{isAr ? "الموقع" : "Site"}</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8 space-y-6">
        {/* Collapsible Quick Guide */}
        {guideOpen && (
          <section className="rounded-2xl border border-terracotta/30 bg-card p-5 space-y-3 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif text-lg font-semibold text-ink">
                {isAr ? "دليل استخدام استوديو الشمس" : "Shamsgiyat Studio Quick Guide"}
              </h2>
              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                aria-label={isAr ? "إغلاق الدليل" : "Close guide"}
                className="rounded-full border border-hairline p-1.5 text-ink-3 hover:text-ink cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs leading-relaxed text-ink-2">
              <div className="rounded-xl border border-hairline bg-page/70 p-3.5 space-y-1">
                <p className="font-mono text-[10px] font-semibold text-terracotta">
                  {isAr ? "1 · الوضع البسيط" : "1 · Simple Mode"}
                </p>
                <p>
                  {isAr
                    ? "يفتح افتراضياً بمعالج من 3 خطوات لإطلاق إصدار جديد ومحرر تركيز هادئ للمقالات."
                    : "Opens by default with a 3-step release wizard and distraction-free note editor."}
                </p>
              </div>
              <div className="rounded-xl border border-hairline bg-page/70 p-3.5 space-y-1">
                <p className="font-mono text-[10px] font-semibold text-terracotta">
                  {isAr ? "2 · الوضع المتقدم" : "2 · Advanced Mode"}
                </p>
                <p>
                  {isAr
                    ? "يُظهر كل الحقول مع قائمة (⋯) للمقارنة Diff والتراجع Undo والتصدير JSON."
                    : "Unlocks all fields with a clean (⋯) menu for Diff, Undo, and JSON export."}
                </p>
              </div>
              <div className="rounded-xl border border-hairline bg-page/70 p-3.5 space-y-1">
                <p className="font-mono text-[10px] font-semibold text-terracotta">
                  {isAr ? "3 · اختصارات سريعة" : "3 · Shortcuts"}
                </p>
                <p>
                  {isAr
                    ? "Ctrl+S للحفظ · Ctrl+Shift+D للفروقات · Ctrl+Z للتراجع خارج الحقول."
                    : "Ctrl+S save · Ctrl+Shift+D diff · Ctrl+Z undo outside inputs."}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Overview View */}
        {view.kind === "overview" && (
          <>
            <StudioHealthStrip refreshKey={healthKey} />
            <StudioOverview
              mode={mode}
              refreshKey={healthKey}
              onSelectApp={(appId) => navigateTo({ kind: "app", appId })}
              onSelectNote={(slug) => navigateTo({ kind: "note", slug })}
              onNewNote={() => navigateTo({ kind: "note", isNew: true })}
            />
          </>
        )}

        {/* App View: Simple Wizard vs Advanced Full Editor */}
        {view.kind === "app" &&
          (mode === "simple" ? (
            <StudioAppWizard
              appId={view.appId}
              onBack={() => navigateTo({ kind: "overview" })}
              onSwitchToAdvanced={() => changeMode("advanced")}
              onToast={showToast}
              onDirtyChange={setIsDirty}
              onSaved={handleSaved}
            />
          ) : (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => navigateTo({ kind: "overview" })}
                  className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-card px-3.5 py-1.5 font-mono text-[11px] text-ink-2 hover:text-ink transition-colors cursor-pointer"
                >
                  <BackIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isAr ? "العودة للنظرة العامة" : "Back to overview"}</span>
                </button>
              </div>
              <StudioAppsEditor
                key={view.appId}
                initialAppId={view.appId}
                onToast={showToast}
                onDirtyChange={setIsDirty}
                onSaved={handleSaved}
              />
            </div>
          ))}

        {/* Note View: Simple Focus vs Advanced Full Editor */}
        {view.kind === "note" && (
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => navigateTo({ kind: "overview" })}
                className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-card px-3.5 py-1.5 font-mono text-[11px] text-ink-2 hover:text-ink transition-colors cursor-pointer"
              >
                <BackIcon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isAr ? "العودة للنظرة العامة" : "Back to overview"}</span>
              </button>
            </div>
            <StudioNotesEditor
              key={`${view.slug ?? "new"}-${view.isNew ? "1" : "0"}`}
              initialSlug={view.slug}
              autoCreateNew={view.isNew}
              simpleMode={mode === "simple"}
              onToast={showToast}
              onDirtyChange={setIsDirty}
              onSaved={handleSaved}
            />
          </div>
        )}
      </main>

      <StudioConfirmModal
        open={pendingView !== null}
        title={isAr ? "تغييرات غير محفوظة" : "Unsaved Changes"}
        description={
          isAr
            ? "لديك تغييرات غير محفوظة. هل تريد المغادرة وتجاهل التعديلات؟"
            : "You have unsaved changes. Leave and discard them?"
        }
        confirmLabel={isAr ? "مغادرة وتجاهل" : "Leave & Discard"}
        danger
        onConfirm={() => {
          const target = pendingView;
          setPendingView(null);
          setIsDirty(false);
          if (target) setView(target);
        }}
        onCancel={() => setPendingView(null)}
      />

      <FloatingToast open={toast.open}>
        <span className="inline-flex items-center gap-2">
          {toast.isError ? (
            <AlertCircle className="h-3.5 w-3.5 text-[#FF8C7A]" aria-hidden="true" />
          ) : (
            <Check className="h-3.5 w-3.5 text-[#E8B185]" aria-hidden="true" />
          )}
          <span>{toast.message}</span>
        </span>
      </FloatingToast>

      <footer className="mx-auto max-w-7xl px-5 pb-10 pt-4 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-4 font-mono text-[10px] text-ink-3">
          <span>
            {isAr
              ? "استوديو الشمس · كل التغييرات تُحفظ محلياً في content/"
              : "Shamsgiyat Studio · Changes saved locally to content/"}
          </span>
          <span dir="ltr" className="hidden sm:inline">
            Ctrl+S Save · Ctrl+Shift+D Diff · Esc Back
          </span>
        </div>
      </footer>
    </div>
  );
}
