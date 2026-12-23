"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { LocalizedLink as Link } from "@/components/LocalizedLink";
import { ArrowUpRight, Check, Download, ExternalLink, X } from "lucide-react";
import { getLocalizedApp, type AppRelease } from "@/data/apps";
import { GeometricMotif } from "@/components/GeometricMotif";
import { useLanguage } from "@/components/LanguageProvider";
import {
  type DetectedPlatform,
  getClientPlatform,
  isPreferredDownloadPlatform,
} from "@/lib/platform";

const emptySubscribe = () => () => {};

interface AppDetailModalProps {
  app: AppRelease | null;
  onClose: () => void;
}

export function AppDetailModal({ app, onClose }: AppDetailModalProps) {
  if (!app) return null;
  return <AppDetailModalInner key={app.id} app={app} onClose={onClose} />;
}

function AppDetailModalInner({
  app,
  onClose,
}: {
  app: AppRelease;
  onClose: () => void;
}) {
  const [downloadedPlatform, setDownloadedPlatform] = useState<string | null>(
    null
  );
  const [isClosing, setIsClosing] = useState(false);
  const closeTimerRef = useRef<number | null>(null);
  const detectedPlatform = useSyncExternalStore<DetectedPlatform>(
    emptySubscribe,
    getClientPlatform,
    () => "other"
  );
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const { lang, t } = useLanguage();

  const requestClose = useCallback(() => {
    if (isClosing) return;
    const isInstant =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.getAttribute("data-perf") === "minimal";
    if (isInstant) {
      onClose();
      return;
    }
    setIsClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      onClose();
    }, 190);
  }, [isClosing, onClose]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const prevBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.__shamsLenis?.stop();

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    setTimeout(() => closeBtnRef.current?.focus(), 10);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        requestClose();
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevBodyOverflow;
      window.__shamsLenis?.start();
      previousFocusRef.current?.focus();
    };
  }, [app, requestClose]);

  if (!app) return null;
  const content = getLocalizedApp(app, lang);

  return (
    <div
      data-lenis-prevent
      className={`${isClosing ? "modal-backdrop-out pointer-events-none" : "modal-backdrop-in"} fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-umber/65 backdrop-blur-sm overscroll-contain`}
      onClick={requestClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-app-title"
    >
      <div
        ref={dialogRef}
        data-lenis-prevent
        className={`${isClosing ? "modal-panel-out" : "modal-panel-in"} relative w-full max-w-3xl max-h-[90vh] supports-[height:100dvh]:max-h-[90dvh] overflow-y-auto overscroll-contain rounded-2xl border border-hairline bg-page p-6 sm:p-10 shadow-2xl text-ink`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          ref={closeBtnRef}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            requestClose();
          }}
          aria-label="Close application details"
          className="absolute top-5 end-5 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-hairline bg-elevated text-ink transition-colors hover:bg-terracotta hover:text-cream cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header */}
        <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center pb-6 border-b border-hairline">
          <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-hairline">
            <GeometricMotif variant={app.motif} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-terracotta">
              <span>
                {app.index} / {content.categoryLabel}
              </span>
              <span>·</span>
              <span>{app.version}</span>
              <span>·</span>
              <span className="text-ink-3">{app.releaseDate}</span>
            </div>
            <h3
              id="modal-app-title"
              className="mt-1 font-serif text-4xl font-medium text-ink"
            >
              {content.name}
            </h3>
            <p className="mt-1 text-base text-ink-2">{content.tagline}</p>
          </div>
        </div>

        {/* Description & Highlights */}
        <div className="mt-6 space-y-6">
          <p className="text-sm sm:text-base leading-relaxed text-ink/90">
            {content.description}
          </p>

          <div>
            <h4 className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-3 mb-3">
              {t.modal.capabilities}
            </h4>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {content.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 rounded-xl border border-hairline bg-elevated/45 px-3.5 py-2.5 text-sm text-ink"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-terracotta" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Downloads */}
          <div className="rounded-xl border border-hairline bg-elevated/60 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h4 className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-2">
                {t.modal.distribution} ({app.size})
              </h4>
              <span className="font-mono text-[10px] text-ink-3">
                {content.requirements}
              </span>
            </div>

            <div
              className={`grid grid-cols-1 gap-3 ${
                app.downloads.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-3"
              }`}
            >
              {app.downloads.map((dl) => {
                const isDone = downloadedPlatform === dl.platform;
                const isWeb = dl.platform === "Web";
                const isExternal = dl.url.startsWith("http");
                const isRecommended =
                  app.downloads.length > 1 &&
                  isPreferredDownloadPlatform(dl.platform, detectedPlatform);
                return (
                  <a
                    key={dl.platform}
                    href={dl.url}
                    target={isExternal ? "_blank" : undefined}
                    rel={isExternal ? "noopener noreferrer" : undefined}
                    data-recommended={isRecommended ? "true" : undefined}
                    onClick={(e) => {
                      if (!isExternal) e.preventDefault();
                      setDownloadedPlatform(dl.platform);
                    }}
                    className={`relative flex items-center justify-between gap-2 rounded-xl px-4 py-3 font-mono text-xs transition-all duration-300 ${
                      isDone
                        ? "bg-espresso text-cream"
                        : isRecommended
                          ? "bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)] ring-2 ring-terracotta/75 ring-offset-2 ring-offset-elevated hover:bg-[var(--btn-primary-hover)]"
                          : "bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)]"
                    }`}
                  >
                    {isRecommended && !isDone && (
                      <span className="pointer-events-none absolute -top-2.5 end-3 rounded-full border border-terracotta/60 bg-elevated px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-terracotta leading-none">
                        {lang === "ar" ? "لجهازك" : "For you"}
                      </span>
                    )}
                    <span className="truncate">
                      {content.downloadLabels?.[dl.platform] ?? dl.label}
                    </span>
                    {isDone ? (
                      <Check className="h-4 w-4 shrink-0" />
                    ) : isWeb || isExternal ? (
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <Download className="h-3.5 w-3.5 shrink-0" />
                    )}
                  </a>
                );
              })}
            </div>

            {downloadedPlatform && (
              <p className="mt-3 font-mono text-[11px] text-ink-2">
                ✓{" "}
                {app.downloads
                  .find((d) => d.platform === downloadedPlatform)
                  ?.url.startsWith("http")
                  ? lang === "ar"
                    ? `تم فتح رابط تحميل ${content.name} في نافذة جديدة.`
                    : `Opened ${content.name} (${downloadedPlatform}) download in a new tab.`
                  : `${t.modal.prepared} ${downloadedPlatform} — ${content.name}. ${t.modal.connectNote}`}
              </p>
            )}
          </div>

          {/* Changelog + Full Page Link */}
          <div className="border-t border-hairline pt-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2.5">
              <h4 className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-3">
                {t.modal.changelog}
              </h4>
              {content.changelog.map((entry) => (
                <div
                  key={entry.version}
                  className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4 text-sm"
                >
                  <span className="font-mono text-xs font-bold text-terracotta shrink-0">
                    {entry.version} · {entry.date}
                  </span>
                  <span className="text-ink-2">{entry.notes}</span>
                </div>
              ))}
            </div>

            <Link
              href={`/apps/${app.id}`}
              onClick={onClose}
              className="inline-flex items-center gap-2 rounded-full border border-hairline bg-elevated px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ink hover:border-terracotta hover:text-terracotta transition-colors shrink-0"
            >
              <span>{t.modal.openFullPage}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
