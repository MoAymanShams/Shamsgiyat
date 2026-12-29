"use client";

import { useEffect, useRef, useState } from "react";
import { LocalizedLink as Link } from "@/components/LocalizedLink";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Gauge,
  Globe,
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from "lucide-react";
import { useStudioTheme } from "@/components/ThemeProvider";
import { useLanguage } from "@/components/LanguageProvider";
import {
  PERF_LABELS,
  PERF_MODES,
  usePerformance,
  type PerfMode,
} from "@/components/PerformanceProvider";
import { getLocalizedApp } from "@/data/apps";
import { useApps } from "@/components/AppReleasesProvider";
import { GeometricMotif } from "@/components/GeometricMotif";
import { emitSecret } from "@/lib/secrets";

type SectionKey = "apps" | "craft" | "releases" | null;

export function Navbar() {
  const apps = useApps();
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionKey>(null);
  const [appsMenuOpen, setAppsMenuOpen] = useState(false);
  const [hiddenInFooter, setHiddenInFooter] = useState(false);
  const [revealAtTop, setRevealAtTop] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [perfMenuOpen, setPerfMenuOpen] = useState(false);
  const perfMenuRef = useRef<HTMLDivElement>(null);
  const { theme, toggleTheme } = useStudioTheme();
  const { lang, t, toggleLang } = useLanguage();
  const {
    mode: perfMode,
    isAuto: perfIsAuto,
    setMode: setPerfMode,
    resetToAuto: resetPerfToAuto,
  } = usePerformance();
  const pathname = usePathname();
  const sunClicksRef = useRef<{ count: number; lastAt: number }>({
    count: 0,
    lastAt: 0,
  });
  const [sunPulse, setSunPulse] = useState(0);

  const handleSunLogoClick = (e: React.MouseEvent<HTMLSpanElement>) => {
    const now = Date.now();
    const state = sunClicksRef.current;
    if (now - state.lastAt > 700) {
      state.count = 1;
    } else {
      state.count += 1;
    }
    state.lastAt = now;

    if (state.count === 3) {
      setSunPulse(1);
      window.setTimeout(() => setSunPulse(0), 260);
    } else if (state.count === 5) {
      setSunPulse(2);
      window.setTimeout(() => setSunPulse(0), 260);
    } else if (state.count >= 7) {
      e.preventDefault();
      e.stopPropagation();
      state.count = 0;
      setSunPulse(0);
      emitSecret("open", "tantrum", "navbar-sun");
    }
  };

  const handleSectionClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    sectionId: "apps" | "craft" | "releases"
  ) => {
    if (pathname === "/") {
      const targetEl = document.getElementById(sectionId);
      if (targetEl) {
        e.preventDefault();
        setAppsMenuOpen(false);
        if (sectionId === "releases") {
          window.dispatchEvent(new Event("shams:expand-footer"));
        } else if (window.__shamsLenis) {
          window.__shamsLenis.scrollTo(targetEl, {
            duration: 1.25,
            offset: -76,
          });
        } else {
          window.scrollTo({
            top: targetEl.getBoundingClientRect().top + window.scrollY - 76,
            behavior: "smooth",
          });
        }
      }
    }
  };

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
      if (window.scrollY < 260) setActiveSection(null);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Track which section is currently in view
  useEffect(() => {
    const ids: ("apps" | "craft" | "releases")[] = ["apps", "craft", "releases"];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id as SectionKey);
          }
        });
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: 0.01 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Hide top navbar when Footer expands into full-screen Hero mode
  useEffect(() => {
    const onFooterExpanded = (e: Event) => {
      const detail = (e as CustomEvent<boolean>).detail;
      setHiddenInFooter(Boolean(detail));
      if (!detail) setRevealAtTop(false);
    };
    window.addEventListener("shams:footer-expanded", onFooterExpanded);
    return () =>
      window.removeEventListener("shams:footer-expanded", onFooterExpanded);
  }, []);

  // Reveal header when moving mouse near the top edge while in Hero Footer
  useEffect(() => {
    if (!hiddenInFooter) return;

    const onMouseMove = (e: MouseEvent) => {
      if (e.clientY <= 72) {
        setRevealAtTop(true);
      } else if (e.clientY > 110) {
        setRevealAtTop(false);
      }
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMouseMove);
  }, [hiddenInFooter]);

  // Close mobile menu on Escape & lock background scroll
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    window.__shamsLenis?.stop();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      window.__shamsLenis?.start();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileMenuOpen]);

  const handleThemeToggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    toggleTheme({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  };

  // Close performance dropdown on outside click / Escape
  useEffect(() => {
    if (!perfMenuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!perfMenuRef.current?.contains(e.target as Node)) {
        setPerfMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPerfMenuOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [perfMenuOpen]);

  const isAr = lang === "ar";
  const resolvedPerf: PerfMode = perfMode === "pending" ? "full" : perfMode;
  const perfLabel = perfIsAuto
    ? `${isAr ? PERF_LABELS.auto.ar : PERF_LABELS.auto.en} · ${
        isAr ? PERF_LABELS[resolvedPerf].ar : PERF_LABELS[resolvedPerf].en
      }`
    : isAr
    ? PERF_LABELS[resolvedPerf].ar
    : PERF_LABELS[resolvedPerf].en;

  const perfOptions = [
    {
      id: "auto",
      label: isAr ? PERF_LABELS.auto.ar : PERF_LABELS.auto.en,
      hint: isAr ? PERF_LABELS.auto.hintAr : PERF_LABELS.auto.hintEn,
      active: perfIsAuto,
      onSelect: resetPerfToAuto,
    },
    ...PERF_MODES.map((m) => ({
      id: m,
      label: isAr ? PERF_LABELS[m].ar : PERF_LABELS[m].en,
      hint: isAr ? PERF_LABELS[m].hintAr : PERF_LABELS[m].hintEn,
      active: !perfIsAuto && resolvedPerf === m,
      onSelect: () => setPerfMode(m),
    })),
  ];

  const navItems: {
    key: "apps" | "craft" | "releases";
    num: string;
    label: string;
    href: string;
  }[] = [
    {
      key: "apps",
      num: "01",
      label: t.nav.apps.replace("01 / ", ""),
      href: "/#apps",
    },
    {
      key: "craft",
      num: "02",
      label: t.nav.craft.replace("02 / ", ""),
      href: "/#craft",
    },
    {
      key: "releases",
      num: "03",
      label: t.nav.releases.replace("03 / ", ""),
      href: "/#releases",
    },
  ];

  const shouldHideHeader = hiddenInFooter && !revealAtTop;

  return (
    <>
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-500 ${
        shouldHideHeader
          ? "-translate-y-full opacity-0 pointer-events-none"
          : "translate-y-0 opacity-100"
      } ${
        mobileMenuOpen
          ? "bg-page border-b border-hairline py-3.5"
          : scrolled
            ? "bg-nav backdrop-blur-md border-b border-hairline py-3.5"
            : "bg-transparent py-6"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-10">
        {/* Brand Wordmark */}
        <Link
          href="/"
          className="group flex items-center gap-2 sm:gap-3 text-ink focus:outline-none shrink-0"
        >
          <span
            onClick={handleSunLogoClick}
            className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-hairline bg-page overflow-hidden"
          >
            <span
              className={`h-3.5 w-3.5 rounded-full bg-terracotta transition-transform duration-300 group-hover:scale-125 ${
                sunPulse === 1
                  ? "scale-[1.35]"
                  : sunPulse === 2
                  ? "scale-[1.5] bg-[#B83227]"
                  : ""
              }`}
            />
            <span className="absolute bottom-0 inset-x-0 h-2.5 bg-espresso/85" />
          </span>
          <span className="font-serif text-base sm:text-xl font-semibold tracking-tight whitespace-nowrap">
            {lang === "ar" ? "الشمس للبرمجيات" : "Shamsgiyat"}
          </span>
        </Link>

        {/* Upgraded Editorial Pill Navigation */}
        <nav
          aria-label="Primary sections"
          className="hidden lg:flex items-center gap-1 rounded-full border border-hairline bg-page/70 backdrop-blur-md p-1.5 shadow-sm"
        >
          {navItems.map((item) => {
            const isActive = activeSection === item.key;
            const isApps = item.key === "apps";

            return (
              <div
                key={item.key}
                className="relative"
                onMouseEnter={() => isApps && setAppsMenuOpen(true)}
                onMouseLeave={() => isApps && setAppsMenuOpen(false)}
              >
                <Link
                  href={item.href}
                  onClick={(e) => handleSectionClick(e, item.key)}
                  className={`group relative inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-mono text-xs uppercase tracking-[0.12em] transition-all duration-300 ${
                    isActive
                      ? "bg-terracotta/14 text-ink"
                      : "text-ink-2 hover:text-ink"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full transition-all duration-300 ${
                      isActive
                        ? "bg-terracotta scale-100"
                        : "bg-terracotta/0 scale-0 group-hover:bg-terracotta/60 group-hover:scale-100"
                    }`}
                  />
                  <span className="text-terracotta font-bold">{item.num}</span>
                  <span className="opacity-40">/</span>
                  <span>{item.label}</span>
                  {isApps && (
                    <ChevronDown
                      className={`h-3 w-3 opacity-60 transition-transform duration-200 ${
                        appsMenuOpen ? "rotate-180 text-terracotta opacity-100" : ""
                      }`}
                    />
                  )}
                  <span
                    className={`pointer-events-none absolute bottom-1 inset-x-4 h-[1.5px] origin-center rounded-full bg-terracotta transition-transform duration-300 ${
                      isActive
                        ? "scale-x-100"
                        : "scale-x-0 group-hover:scale-x-100"
                    }`}
                  />
                </Link>

                {/* Quick-Jump Themed Apps Dropdown (clip-path curtain reveal) */}
                {isApps && (
                  <div
                    aria-hidden={!appsMenuOpen}
                    className={`absolute top-full start-0 pt-2.5 w-72 z-50 transition-[opacity,visibility] duration-260 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                      appsMenuOpen
                        ? "opacity-100 visible pointer-events-auto"
                        : "opacity-0 invisible pointer-events-none"
                    }`}
                  >
                    <div
                      className={`rounded-2xl border border-hairline bg-page/95 backdrop-blur-xl p-2 shadow-2xl space-y-1 transition-[clip-path,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                        appsMenuOpen
                          ? "[clip-path:inset(0_0_0_0_round_1rem)] translate-y-0"
                          : "[clip-path:inset(0_0_100%_0_round_1rem)] -translate-y-1"
                      }`}
                      style={{
                        backgroundColor: "var(--app-surface, var(--surface-page))",
                        borderColor: "var(--app-border, var(--border-hairline))",
                      }}
                    >
                      {apps.map((app, idx) => {
                        const content = getLocalizedApp(app, lang);
                        return (
                          <Link
                            key={app.id}
                            href={`/apps/${app.id}`}
                            tabIndex={appsMenuOpen ? 0 : -1}
                            onClick={() => setAppsMenuOpen(false)}
                            style={{
                              transitionDelay: appsMenuOpen ? `${idx * 30}ms` : "0ms",
                            }}
                            className={`group/item flex items-center gap-3 rounded-xl p-2.5 transition-[opacity,transform,background-color] duration-240 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-terracotta/12 ${
                              appsMenuOpen
                                ? "opacity-100 translate-y-0"
                                : "opacity-0 -translate-y-1"
                            }`}
                          >
                            <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-hairline">
                              <GeometricMotif variant={app.motif} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-serif text-base font-medium text-ink group-hover/item:text-terracotta transition-colors truncate">
                                  {content.name}
                                </span>
                                <span className="font-mono text-[10px] text-terracotta">
                                  {app.version}
                                </span>
                              </div>
                              <span className="block font-mono text-[10px] text-ink-3 truncate">
                                {content.categoryLabel} ·{" "}
                                {app.platforms
                                  .map((p) => content.platformLabels?.[p] ?? p)
                                  .join(" · ")}
                              </span>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Actions: Search + Language + Theme + CTA */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event("shams:open-palette"))}
            aria-label="Open command palette"
            data-cursor="magnetic"
            className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-page/80 backdrop-blur-sm px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-2 transition-all duration-300 hover:border-terracotta hover:text-terracotta cursor-pointer"
          >
            <Search className="h-3.5 w-3.5 text-terracotta" />
            <span className="hidden sm:inline">⌘K</span>
          </button>

          <button
            type="button"
            onClick={toggleLang}
            aria-label="Toggle language"
            data-cursor="magnetic"
            className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-page/80 backdrop-blur-sm px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-2 transition-all duration-300 hover:border-terracotta hover:text-terracotta cursor-pointer"
          >
            <Globe className="h-3.5 w-3.5 text-terracotta" />
            <span>{lang === "en" ? "AR" : "EN"}</span>
          </button>

          <button
            type="button"
            onClick={handleThemeToggle}
            aria-label={
              theme === "daylight"
                ? lang === "ar"
                  ? "الوضع الحالي: الضحى — التبديل إلى الغسق"
                  : "Current: Daylight — switch to Dusk"
                : lang === "ar"
                ? "الوضع الحالي: الغسق — التبديل إلى الضحى"
                : "Current: Dusk — switch to Daylight"
            }
            title={
              theme === "daylight"
                ? lang === "ar"
                  ? "التبديل إلى الغسق"
                  : "Switch to Dusk"
                : lang === "ar"
                ? "التبديل إلى الضحى"
                : "Switch to Daylight"
            }
            data-cursor="magnetic"
            className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-page/80 backdrop-blur-sm px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-2 transition-all duration-300 hover:border-terracotta hover:text-terracotta cursor-pointer"
          >
            {/* Shows the CURRENT theme (not the target) to avoid confusion */}
            {theme === "daylight" ? (
              <>
                <Sun className="h-3.5 w-3.5 text-terracotta" />
                <span className="hidden sm:inline">{t.nav.daylight}</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-terracotta" />
                <span className="hidden sm:inline">{t.nav.dusk}</span>
              </>
            )}
          </button>

          {/* Performance Mode (desktop dropdown) */}
          <div ref={perfMenuRef} className="relative hidden lg:block">
            <button
              type="button"
              onClick={() => setPerfMenuOpen((p) => !p)}
              aria-haspopup="menu"
              aria-expanded={perfMenuOpen}
              aria-label={lang === "ar" ? "وضع الأداء" : "Performance mode"}
              title={lang === "ar" ? "وضع الأداء" : "Performance mode"}
              data-cursor="magnetic"
              className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-page/80 backdrop-blur-sm px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-2 transition-all duration-300 hover:border-terracotta hover:text-terracotta cursor-pointer"
            >
              <Gauge className="h-3.5 w-3.5 text-terracotta" />
              <span>{perfLabel}</span>
            </button>

            <div
              role="menu"
              aria-hidden={!perfMenuOpen}
              className={`absolute top-full end-0 mt-2.5 w-72 z-50 rounded-2xl border border-hairline bg-page p-2 shadow-2xl space-y-1 transition-[clip-path,opacity,transform,visibility] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                perfMenuOpen
                  ? "[clip-path:inset(0_0_0_0_round_1rem)] opacity-100 translate-y-0 visible pointer-events-auto"
                  : "[clip-path:inset(0_0_100%_0_round_1rem)] opacity-0 -translate-y-1 invisible pointer-events-none"
              }`}
            >
              <p className="px-2.5 pt-1.5 pb-1 font-mono text-[10px] uppercase tracking-[0.18em] text-terracotta">
                {lang === "ar" ? "وضع الأداء" : "Performance Mode"}
              </p>
              {perfOptions.map((opt, idx) => (
                <button
                  key={opt.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={opt.active}
                  tabIndex={perfMenuOpen ? 0 : -1}
                  onClick={() => {
                    opt.onSelect();
                    setPerfMenuOpen(false);
                  }}
                  style={{
                    transitionDelay: perfMenuOpen ? `${idx * 25}ms` : "0ms",
                  }}
                  className={`flex w-full items-start justify-between gap-3 rounded-xl px-2.5 py-2 text-start transition-[opacity,transform,background-color] duration-240 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer ${
                    perfMenuOpen
                      ? "opacity-100 translate-y-0"
                      : "opacity-0 -translate-y-1"
                  } ${
                    opt.active ? "bg-terracotta/14" : "hover:bg-terracotta/8"
                  }`}
                >
                  <span className="min-w-0">
                    <span className="block font-serif text-base text-ink">
                      {opt.label}
                    </span>
                    <span className="block text-[11px] leading-snug text-ink-3">
                      {opt.hint}
                    </span>
                  </span>
                  {opt.active && (
                    <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-terracotta" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Mobile Hamburger Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-full border border-hairline bg-page/85 text-ink hover:border-terracotta hover:text-terracotta transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </header>

      {/* Mobile Editorial Drawer (sibling of header so fixed resolves to viewport) */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-x-0 top-[65px] bottom-0 z-50 overflow-y-auto bg-page px-6 py-8 space-y-8">
          {/* Primary Sections */}
          <div className="space-y-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-terracotta">
              {lang === "ar" ? "أقسام الموقع" : "Sections"}
            </p>
            <div className="space-y-2">
              {navItems.map((item) => (
                <Link
                  key={item.key}
                  href={item.href}
                  onClick={(e) => {
                    setMobileMenuOpen(false);
                    handleSectionClick(e, item.key);
                  }}
                  className="flex items-center justify-between rounded-xl border border-hairline bg-elevated px-4 py-3 font-serif text-xl text-ink transition-colors hover:border-terracotta"
                >
                  <span className="flex items-center gap-3">
                    <span className="font-mono text-xs text-terracotta">
                      {item.num}
                    </span>
                    <span>{item.label}</span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-terracotta" />
                </Link>
              ))}
            </div>
          </div>

          {/* Apps Quick Grid */}
          <div className="space-y-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-terracotta">
              {lang === "ar" ? "تطبيقات الاستوديو" : "Applications"}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {apps.map((app) => {
                const content = getLocalizedApp(app, lang);
                return (
                  <Link
                    key={app.id}
                    href={`/apps/${app.id}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 rounded-xl border border-hairline bg-elevated p-3 transition-colors hover:border-terracotta"
                  >
                    <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-hairline">
                      <GeometricMotif variant={app.motif} />
                    </div>
                    <div className="min-w-0">
                      <div className="font-serif text-base font-medium text-ink truncate">
                        {content.name}
                      </div>
                      <div className="font-mono text-[10px] text-ink-3 truncate">
                        {content.categoryLabel} · {app.version}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Performance Mode (mobile) */}
          <div className="space-y-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-terracotta">
              {lang === "ar" ? "وضع الأداء" : "Performance Mode"}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {perfOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={opt.active}
                  onClick={opt.onSelect}
                  className={`rounded-xl border px-3 py-2.5 text-start transition-colors cursor-pointer ${
                    opt.active
                      ? "border-terracotta bg-terracotta/14"
                      : "border-hairline bg-elevated hover:border-terracotta"
                  }`}
                >
                  <span className="flex items-center justify-between gap-2 font-serif text-base text-ink">
                    {opt.label}
                    {opt.active && <Check className="h-3.5 w-3.5 text-terracotta" />}
                  </span>
                  <span className="block text-[11px] leading-snug text-ink-3">
                    {opt.hint}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Utility Pages */}
          <div className="space-y-3 pb-8">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-terracotta">
              {lang === "ar" ? "صفحات الاستوديو" : "Studio Pages"}
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                { href: "/support", en: "Support", ar: "الدعم" },
                { href: "/privacy", en: "Privacy", ar: "الخصوصية" },
                { href: "/terms", en: "Terms", ar: "الشروط" },
                { href: "/changelog", en: "Changelog", ar: "السجل" },
                { href: "/verify", en: "Verify", ar: "التحقق" },
                { href: "/about", en: "About", ar: "عن الاستوديو" },
                { href: "/press", en: "Press Kit", ar: "الصحافة" },
              ].map((p) => (
                <Link
                  key={p.href}
                  href={p.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-full border border-hairline bg-elevated px-3.5 py-1.5 font-mono text-xs text-ink-2 transition-colors hover:border-terracotta hover:text-ink"
                >
                  {lang === "ar" ? p.ar : p.en}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
