"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Globe, Moon, Search, Sun, X } from "lucide-react";
import { getLocalizedApp, SHAMS_APPS } from "@/data/apps";
import { useStudioTheme } from "@/components/ThemeProvider";
import { useLanguage } from "@/components/LanguageProvider";
import {
  PERF_LABELS,
  PERF_MODES,
  usePerformance,
} from "@/components/PerformanceProvider";

interface PaletteItem {
  id: string;
  group: "apps" | "nav" | "actions";
  label: string;
  hint?: string;
  onSelect: () => void;
}

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const router = useRouter();
  const { theme, toggleTheme } = useStudioTheme();
  const { lang, t, toggleLang } = useLanguage();
  const {
    mode: perfMode,
    setMode: setPerfMode,
    resetToAuto: resetPerfToAuto,
  } = usePerformance();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => {
          const next = !prev;
          if (next) {
            setQuery("");
            setActiveIndex(0);
          }
          return next;
        });
      }
    };
    const onOpenCustom = () => {
      setQuery("");
      setActiveIndex(0);
      setOpen(true);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("shams:open-palette", onOpenCustom);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("shams:open-palette", onOpenCustom);
    };
  }, []);

  useEffect(() => {
    if (open) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      setTimeout(() => inputRef.current?.focus(), 20);
    } else if (previousFocusRef.current) {
      previousFocusRef.current.focus();
      previousFocusRef.current = null;
    }
  }, [open]);

  const items: PaletteItem[] = useMemo(() => {
    const appItems: PaletteItem[] = SHAMS_APPS.map((app) => {
      const content = getLocalizedApp(app, lang);
      return {
        id: `app-${app.id}`,
        group: "apps",
        label: content.name,
        hint: `${app.version} · ${content.categoryLabel}`,
        onSelect: () => {
          setOpen(false);
          router.push(`/apps/${app.id}`);
        },
      };
    });

    const navItems: PaletteItem[] = [
      {
        id: "nav-apps",
        group: "nav",
        label: t.nav.apps,
        onSelect: () => {
          setOpen(false);
          router.push("/#apps");
        },
      },
      {
        id: "nav-craft",
        group: "nav",
        label: t.nav.craft,
        onSelect: () => {
          setOpen(false);
          router.push("/#craft");
        },
      },
      {
        id: "nav-releases",
        group: "nav",
        label: t.nav.releases,
        onSelect: () => {
          setOpen(false);
          router.push("/#releases");
        },
      },
      {
        id: "page-privacy",
        group: "nav",
        label: lang === "ar" ? "سياسة الخصوصية" : "Privacy Policy",
        hint: "/privacy",
        onSelect: () => {
          setOpen(false);
          router.push("/privacy");
        },
      },
      {
        id: "page-support",
        group: "nav",
        label: lang === "ar" ? "الدعم الفني والاقتراحات" : "Support & Feedback",
        hint: "/support",
        onSelect: () => {
          setOpen(false);
          router.push("/support");
        },
      },
      {
        id: "page-terms",
        group: "nav",
        label: lang === "ar" ? "شروط الاستخدام" : "Terms & EULA",
        hint: "/terms",
        onSelect: () => {
          setOpen(false);
          router.push("/terms");
        },
      },
      {
        id: "page-changelog",
        group: "nav",
        label: lang === "ar" ? "سجل الإصدارات" : "Unified Changelog",
        hint: "/changelog",
        onSelect: () => {
          setOpen(false);
          router.push("/changelog");
        },
      },
      {
        id: "page-verify",
        group: "nav",
        label: lang === "ar" ? "التحقق SHA-256" : "Verify Checksums",
        hint: "/verify",
        onSelect: () => {
          setOpen(false);
          router.push("/verify");
        },
      },
      {
        id: "page-about",
        group: "nav",
        label: lang === "ar" ? "عن الشمس للبرمجيات" : "About Shamsgiyat",
        hint: "/about",
        onSelect: () => {
          setOpen(false);
          router.push("/about");
        },
      },
      {
        id: "page-press",
        group: "nav",
        label: lang === "ar" ? "حقيبة الصحافة" : "Press Kit",
        hint: "/press",
        onSelect: () => {
          setOpen(false);
          router.push("/press");
        },
      },
    ];

    const actionItems: PaletteItem[] = [
      {
        id: "action-theme",
        group: "actions",
        label: t.palette.toggleTheme,
        hint: theme === "daylight" ? "Dusk" : "Daylight",
        onSelect: () => {
          toggleTheme();
          setOpen(false);
        },
      },
      {
        id: "action-lang",
        group: "actions",
        label: t.palette.toggleLang,
        onSelect: () => {
          toggleLang();
          setOpen(false);
        },
      },
      ...PERF_MODES.map<PaletteItem>((m) => ({
        id: `action-perf-${m}`,
        group: "actions",
        label:
          lang === "ar"
            ? `وضع الأداء: ${PERF_LABELS[m].ar}`
            : `Performance: ${PERF_LABELS[m].en}`,
        hint:
          perfMode === m
            ? lang === "ar"
              ? "الحالي"
              : "Current"
            : lang === "ar"
            ? PERF_LABELS[m].hintAr
            : PERF_LABELS[m].hintEn,
        onSelect: () => {
          setPerfMode(m);
          setOpen(false);
        },
      })),
      {
        id: "action-perf-auto",
        group: "actions",
        label:
          lang === "ar"
            ? `وضع الأداء: ${PERF_LABELS.auto.ar}`
            : `Performance: ${PERF_LABELS.auto.en}`,
        hint: lang === "ar" ? PERF_LABELS.auto.hintAr : PERF_LABELS.auto.hintEn,
        onSelect: () => {
          resetPerfToAuto();
          setOpen(false);
        },
      },
    ];

    return [...appItems, ...navItems, ...actionItems];
  }, [lang, router, t, theme, toggleLang, toggleTheme, perfMode, setPerfMode, resetPerfToAuto]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        (item.hint && item.hint.toLowerCase().includes(q))
    );
  }, [items, query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length ? (prev + 1) % filtered.length : 0
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
      );
    } else if (e.key === "Enter" && filtered[activeIndex]) {
      e.preventDefault();
      filtered[activeIndex].onSelect();
    } else if (e.key === "Tab") {
      // Keep focus trapped inside input while open
      e.preventDefault();
      inputRef.current?.focus();
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[75] flex items-start justify-center pt-[14vh] p-4 bg-umber/65 backdrop-blur-sm"
      onClick={() => setOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-hairline bg-page text-ink shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search Header */}
        <div className="flex items-center gap-3 border-b border-hairline px-5 py-4">
          <Search className="h-4 w-4 text-terracotta shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder={t.palette.placeholder}
            className="w-full bg-transparent text-sm text-ink placeholder:text-ink-3 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close search"
            className="rounded-lg border border-hairline p-1.5 text-ink-3 hover:text-ink cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[52vh] overflow-y-auto p-2.5 space-y-1">
          {filtered.length === 0 ? (
            <p className="py-8 text-center font-mono text-xs text-ink-3">
              {t.palette.noResults}
            </p>
          ) : (
            filtered.map((item, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={item.onSelect}
                  className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-start transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-terracotta/15 text-ink"
                      : "text-ink-2 hover:bg-elevated/50"
                  }`}
                >
                  <span className="flex items-center gap-3 text-sm font-medium">
                    {item.id === "action-theme" ? (
                      theme === "daylight" ? (
                        <Moon className="h-4 w-4 text-terracotta" />
                      ) : (
                        <Sun className="h-4 w-4 text-terracotta" />
                      )
                    ) : item.id === "action-lang" ? (
                      <Globe className="h-4 w-4 text-terracotta" />
                    ) : (
                      <span className="h-1.5 w-1.5 rounded-full bg-terracotta" />
                    )}
                    <span>{item.label}</span>
                  </span>
                  <span className="flex items-center gap-2 font-mono text-[11px] text-ink-3">
                    {item.hint && <span>{item.hint}</span>}
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* Footer Hint */}
        <div className="border-t border-hairline bg-elevated/45 px-5 py-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-3">
          {t.palette.escHint}
        </div>
      </div>
    </div>
  );
}
