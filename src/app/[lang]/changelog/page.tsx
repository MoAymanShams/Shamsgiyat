"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { LocalizedLink as Link } from "@/components/LocalizedLink";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpRight, Rss, ShieldCheck } from "lucide-react";
import { EditorialPageShell } from "@/components/EditorialPageShell";
import { NewsletterSignup } from "@/components/NewsletterSignup";
import { useLanguage } from "@/components/LanguageProvider";
import { useApps } from "@/components/AppReleasesProvider";
import { getLocalizedApp, SHAMS_APPS } from "@/data/apps";

const VALID_APP_IDS = new Set(SHAMS_APPS.map((app) => app.id));

function normalizeAppFilter(value: string | null): string {
  if (!value) return "all";
  return VALID_APP_IDS.has(value) ? value : "all";
}

function ChangelogContent() {
  const { lang, localizePath } = useLanguage();
  const apps = useApps();
  const isAr = lang === "ar";
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialFilter = normalizeAppFilter(searchParams.get("app"));
  const [filterId, setFilterId] = useState<string>(initialFilter);
  const filterGroupRef = useRef<HTMLDivElement>(null);
  const filterBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [filterPill, setFilterPill] = useState<{
    left: number;
    top: number;
    width: number;
    height: number;
  } | null>(null);
  const [filterReady, setFilterReady] = useState(false);
  const listInnerRef = useRef<HTMLDivElement>(null);
  const [listHeight, setListHeight] = useState<number | null>(null);
  const [heightAnimReady, setHeightAnimReady] = useState(false);

  const handleFilterChange = useCallback(
    (nextId: string) => {
      const safe = normalizeAppFilter(nextId);
      setFilterId(safe);
      const url = safe === "all" ? "/changelog" : `/changelog?app=${safe}`;
      router.replace(localizePath(url), { scroll: false });
    },
    [localizePath, router]
  );

  useLayoutEffect(() => {
    const inner = listInnerRef.current;
    if (!inner) return;
    setListHeight(inner.offsetHeight);
  }, [filterId, lang]);

  useEffect(() => {
    const inner = listInnerRef.current;
    if (!inner || typeof ResizeObserver === "undefined") return;
    const raf = window.requestAnimationFrame(() => setHeightAnimReady(true));
    const ro = new ResizeObserver(() => {
      setListHeight(inner.offsetHeight);
    });
    ro.observe(inner);
    return () => {
      window.cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  useEffect(() => {
    const updatePill = () => {
      const container = filterGroupRef.current;
      const activeBtn = filterBtnRefs.current[filterId];
      if (!container || !activeBtn) return;
      setFilterPill({
        left: activeBtn.offsetLeft,
        top: activeBtn.offsetTop,
        width: activeBtn.offsetWidth,
        height: activeBtn.offsetHeight,
      });
    };

    updatePill();
    const raf = window.requestAnimationFrame(() => setFilterReady(true));
    window.addEventListener("resize", updatePill);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", updatePill);
    };
  }, [filterId, lang]);

  const entries = apps.flatMap((app) => {
    const content = getLocalizedApp(app, lang);
    return content.changelog.map((c) => ({
      appId: app.id,
      appName: content.name,
      platforms: app.platforms.map((p) => content.platformLabels?.[p] ?? p),
      ...c,
    }));
  }).filter((item) => filterId === "all" || item.appId === filterId);

  return (
    <EditorialPageShell
      index="07"
      eyebrow={isAr ? "سجل التحديثات" : "Release Log"}
      title={isAr ? "سجل الإصدارات الموحد" : "Unified Changelog"}
      subtitle={
        isAr
          ? "متابعة زمنية لجميع التحديثات والميزات الجديدة في تطبيقات الشمس للبرمجيات."
          : "A chronological record of updates, refinements, and new capabilities across all Shamsgiyat apps."
      }
    >
      {/* Filter Pills with sliding indicator + RSS link */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
        <div
          ref={filterGroupRef}
          role="tablist"
          aria-label={isAr ? "تصفية حسب التطبيق" : "Filter by application"}
          className="relative flex flex-wrap gap-2"
        >
          {filterPill && (
            <span
              aria-hidden="true"
              style={{
                transform: `translate3d(${filterPill.left}px, ${filterPill.top}px, 0)`,
                width: `${filterPill.width}px`,
                height: `${filterPill.height}px`,
              }}
              className={`pointer-events-none absolute top-0 left-0 rounded-full bg-[var(--btn-primary-bg)] shadow-sm motion-reduce:transition-none ${
                filterReady
                  ? "transition-[transform,width,height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  : ""
              }`}
            />
          )}
          <button
            ref={(el) => {
              filterBtnRefs.current.all = el;
            }}
            type="button"
            role="tab"
            aria-selected={filterId === "all"}
            onClick={() => handleFilterChange("all")}
            className={`relative z-10 rounded-full border px-4 py-2 font-mono text-xs uppercase cursor-pointer transition-colors duration-200 ${
              filterId === "all"
                ? filterPill
                  ? "border-transparent text-[var(--btn-primary-fg)]"
                  : "border-transparent bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)]"
                : "border-hairline bg-card/70 text-ink-2 hover:border-terracotta"
            }`}
          >
            {isAr ? "كل التطبيقات" : "All Apps"}
          </button>
          {apps.map((app) => {
            const content = getLocalizedApp(app, lang);
            const active = filterId === app.id;
            return (
              <button
                key={app.id}
                ref={(el) => {
                  filterBtnRefs.current[app.id] = el;
                }}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleFilterChange(app.id)}
                className={`relative z-10 rounded-full border px-4 py-2 font-mono text-xs cursor-pointer transition-colors duration-200 ${
                  active
                    ? filterPill
                      ? "border-transparent text-[var(--btn-primary-fg)]"
                      : "border-transparent bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)]"
                    : "border-hairline bg-card/70 text-ink-2 hover:border-terracotta"
                }`}
              >
                {content.name}
              </button>
            );
          })}
        </div>

        <a
          href="/feed.xml"
          className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-card px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-2 hover:border-terracotta hover:text-terracotta transition-colors"
        >
          <Rss className="h-3.5 w-3.5" aria-hidden="true" />
          <span>RSS</span>
        </a>
      </div>

      {/* Smoothly height-animated Timeline List */}
      <div
        style={listHeight !== null ? { height: `${listHeight}px` } : undefined}
        className={`overflow-hidden ${
          heightAnimReady ? "verify-height-anim" : ""
        }`}
      >
        <div ref={listInnerRef} className="pb-1">
          <div
            key={filterId}
            className="relative border-s border-hairline ps-6 space-y-5"
          >
            {entries.map((entry, idx) => (
              <article
                key={`${entry.appId}-${entry.version}-${idx}`}
                style={{ animationDelay: `${Math.min(idx, 8) * 45}ms` }}
                className="faq-item-enter relative rounded-2xl border border-hairline bg-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <span className="absolute -start-[31px] top-7 h-3 w-3 rounded-full border-2 border-page bg-terracotta" />
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs">
                    <span className="font-bold text-terracotta">
                      {entry.version}
                    </span>
                    <span className="text-ink-3">·</span>
                    <span className="text-ink-3">{entry.date}</span>
                    <span className="text-ink-3">·</span>
                    <span className="rounded-full border border-hairline bg-page px-2.5 py-0.5 text-[11px] text-ink-2">
                      {entry.appName}
                    </span>
                    <span className="text-[10px] text-ink-3">
                      ({entry.platforms.join(" · ")})
                    </span>
                  </div>
                  <p className="text-sm sm:text-base text-ink">{entry.notes}</p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <Link
                    href="/verify"
                    className="inline-flex items-center gap-1 font-mono text-[11px] text-ink-3 hover:text-terracotta transition-colors"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>SHA-256</span>
                  </Link>
                  <Link
                    href={`/apps/${entry.appId}`}
                    className="inline-flex items-center gap-1.5 font-mono text-xs text-terracotta hover:underline"
                  >
                    <span>{isAr ? "صفحة التطبيق" : "App Page"}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* Newsletter Dispatch */}
      <div className="mt-12">
        <NewsletterSignup />
      </div>
    </EditorialPageShell>
  );
}

export default function ChangelogPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-page" />}>
      <ChangelogContent />
    </Suspense>
  );
}
