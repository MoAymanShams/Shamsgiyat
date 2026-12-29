"use client";

import { Fragment, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Globe,
  LifeBuoy,
  Moon,
  Search,
  ShieldCheck,
  Sun,
  X,
} from "lucide-react";
import { getLocalizedApp } from "@/data/apps";
import { useApps } from "@/components/AppReleasesProvider";
import {
  normalizeSearchText,
  triggerDuskPulse,
  triggerEclipse,
  triggerPartialEclipse,
  triggerSolarStorm,
  triggerSunrise,
  triggerTotalEclipse,
} from "@/lib/solar";
import { emitSecret } from "@/lib/secrets";
import type { NoteSummary } from "@/lib/notes-loader";
import { useStudioTheme } from "@/components/ThemeProvider";
import { useLanguage } from "@/components/LanguageProvider";
import { GeometricMotif } from "@/components/GeometricMotif";
import {
  CommandPaletteOrbit,
  type OrbitItem,
} from "@/components/CommandPaletteOrbit";
import {
  PERF_LABELS,
  PERF_MODES,
  usePerformance,
} from "@/components/PerformanceProvider";
import { useFocusTrap } from "@/hooks/useFocusTrap";

function subscribeDesktop(cb: () => void) {
  const mm = window.matchMedia("(min-width: 640px)");
  mm.addEventListener("change", cb);
  return () => mm.removeEventListener("change", cb);
}

function getIsDesktop() {
  return window.matchMedia("(min-width: 640px)").matches;
}

interface PaletteItem {
  id: string;
  group: "apps" | "nav" | "actions";
  label: string;
  hint?: string;
  onSelect: () => void;
}

export function CommandPalette({ notes }: { notes: NoteSummary[] }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [orbitIndex, setOrbitIndex] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [entered, setEntered] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const orbitInputRef = useRef<HTMLInputElement>(null);
  const activeItemRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const dialogPanelRef = useRef<HTMLDivElement>(null);
  useFocusTrap(dialogPanelRef, open, { restoreFocus: false });
  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    getIsDesktop,
    () => false
  );
  const router = useRouter();
  const { theme, toggleTheme } = useStudioTheme();
  const { lang, t, toggleLang, localizePath } = useLanguage();
  const apps = useApps();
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
            setOrbitIndex(0);
          }
          return next;
        });
      }
    };
    const onOpenCustom = () => {
      setQuery("");
      setActiveIndex(0);
      setOrbitIndex(0);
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
    if (!open) {
      if (previousFocusRef.current) {
        previousFocusRef.current.focus();
        previousFocusRef.current = null;
      }
      return;
    }

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    window.__shamsLenis?.stop();
    const timer = setTimeout(() => inputRef.current?.focus(), 20);

    return () => {
      clearTimeout(timer);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      window.__shamsLenis?.start();
    };
  }, [open]);

  // Mount/unmount with enter & exit transitions (instant in minimal / reduced motion)
  useEffect(() => {
    let raf = 0;
    let timer = 0;
    if (open) {
      raf = requestAnimationFrame(() => {
        setMounted(true);
        raf = requestAnimationFrame(() => setEntered(true));
      });
    } else {
      raf = requestAnimationFrame(() => {
        setEntered(false);
        const instant =
          document.documentElement.getAttribute("data-perf") === "minimal" ||
          window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        timer = window.setTimeout(() => setMounted(false), instant ? 0 : 170);
      });
    }
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, [open]);

  // Keep keyboard-selected item visible inside the scrollable results list
  useEffect(() => {
    if (!open) return;
    activeItemRef.current?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open]);

  const items: PaletteItem[] = useMemo(() => {
    const appItems: PaletteItem[] = apps.map((app) => {
      const content = getLocalizedApp(app, lang);
      return {
        id: `app-${app.id}`,
        group: "apps",
        label: content.name,
        hint: `${app.version} · ${content.categoryLabel}`,
        onSelect: () => {
          setOpen(false);
          router.push(localizePath(`/apps/${app.id}`));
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
          router.push(localizePath("/#apps"));
        },
      },
      {
        id: "nav-craft",
        group: "nav",
        label: t.nav.craft,
        onSelect: () => {
          setOpen(false);
          router.push(localizePath("/#craft"));
        },
      },
      {
        id: "nav-releases",
        group: "nav",
        label: t.nav.releases,
        onSelect: () => {
          setOpen(false);
          router.push(localizePath("/#releases"));
        },
      },
      {
        id: "page-privacy",
        group: "nav",
        label: lang === "ar" ? "سياسة الخصوصية" : "Privacy Policy",
        hint: "/privacy",
        onSelect: () => {
          setOpen(false);
          router.push(localizePath("/privacy"));
        },
      },
      {
        id: "page-support",
        group: "nav",
        label: lang === "ar" ? "الدعم الفني والاقتراحات" : "Support & Feedback",
        hint: "/support",
        onSelect: () => {
          setOpen(false);
          router.push(localizePath("/support"));
        },
      },
      {
        id: "page-terms",
        group: "nav",
        label: lang === "ar" ? "شروط الاستخدام" : "Terms & EULA",
        hint: "/terms",
        onSelect: () => {
          setOpen(false);
          router.push(localizePath("/terms"));
        },
      },
      {
        id: "page-changelog",
        group: "nav",
        label: lang === "ar" ? "سجل الإصدارات" : "Unified Changelog",
        hint: "/changelog",
        onSelect: () => {
          setOpen(false);
          router.push(localizePath("/changelog"));
        },
      },
      {
        id: "page-notes",
        group: "nav",
        label: lang === "ar" ? "ملاحظات الاستوديو" : "Studio Notes",
        hint: "/notes",
        onSelect: () => {
          setOpen(false);
          router.push(localizePath("/notes"));
        },
      },
      ...notes.map((note): PaletteItem => {
        const content = lang === "ar" ? note.ar : note.en;
        return {
          id: `note-${note.slug}`,
          group: "nav",
          label: content.title,
          hint: content.categoryLabel,
          onSelect: () => {
            setOpen(false);
            router.push(localizePath(`/notes/${note.slug}`));
          },
        };
      }),
      {
        id: "page-verify",
        group: "nav",
        label: lang === "ar" ? "التحقق SHA-256" : "Verify Checksums",
        hint: "/verify",
        onSelect: () => {
          setOpen(false);
          router.push(localizePath("/verify"));
        },
      },
      {
        id: "page-about",
        group: "nav",
        label: lang === "ar" ? "عن الشمس للبرمجيات" : "About Shamsgiyat",
        hint: "/about",
        onSelect: () => {
          setOpen(false);
          router.push(localizePath("/about"));
        },
      },
      {
        id: "page-press",
        group: "nav",
        label: lang === "ar" ? "حقيبة الصحافة" : "Press Kit",
        hint: "/press",
        onSelect: () => {
          setOpen(false);
          router.push(localizePath("/press"));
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
  }, [apps, lang, localizePath, notes, router, t, theme, toggleLang, toggleTheme, perfMode, setPerfMode, resetPerfToAuto]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const nq = normalizeSearchText(query);
    if (!q) return items;
    const base = items.filter(
      (item) =>
        normalizeSearchText(item.label).includes(nq) ||
        (item.hint && normalizeSearchText(item.hint).includes(nq))
    );
    if (
      nq.includes("eclipse") ||
      nq.includes("conjunction") ||
      nq.includes("كسوف") ||
      nq.includes("اقتران")
    ) {
      if (nq.includes("total") || nq.includes("كلي")) {
        base.unshift({
          id: "secret-total-eclipse",
          group: "actions",
          label: lang === "ar" ? "كسوف كلي" : "Total Eclipse",
          hint: lang === "ar" ? "شمس الواجهة" : "Hero Sun",
          onSelect: () => {
            setOpen(false);
            triggerTotalEclipse();
          },
        });
      } else if (
        nq.includes("mini") ||
        nq.includes("tab") ||
        nq.includes("partial") ||
        nq.includes("تبويب") ||
        nq.includes("جزئي")
      ) {
        base.unshift({
          id: "secret-partial-eclipse",
          group: "actions",
          label: lang === "ar" ? "كسوف التبويب" : "Mini Eclipse",
          hint: lang === "ar" ? "أيقونة التبويب" : "Tab Icon",
          onSelect: () => {
            setOpen(false);
            triggerPartialEclipse();
          },
        });
      } else {
        base.unshift({
          id: "secret-eclipse",
          group: "actions",
          label: lang === "ar" ? "اقتران" : "Conjunction",
          hint: lang === "ar" ? "فوق الصفحة" : "Full Screen",
          onSelect: () => {
            setOpen(false);
            triggerEclipse();
          },
        });
      }
    }
    if (nq.includes("نبضه") || nq.includes("pulse")) {
      base.unshift({
        id: "secret-dusk-pulse",
        group: "actions",
        label: lang === "ar" ? "نبضة شمسية" : "Solar Pulse",
        hint: lang === "ar" ? "ضحى ↔ غسق" : "Daylight ↔ Dusk",
        onSelect: () => {
          setOpen(false);
          triggerDuskPulse();
        },
      });
    }
    if (
      nq.includes("عاصفه") ||
      nq.includes("solar storm") ||
      nq.includes("storm")
    ) {
      base.unshift({
        id: "secret-solar-storm",
        group: "actions",
        label: lang === "ar" ? "عاصفة شمسية" : "Solar Storm",
        hint: lang === "ar" ? "شريط التمرير" : "Top Beam",
        onSelect: () => {
          setOpen(false);
          triggerSolarStorm();
        },
      });
    }
    if (nq.includes("شروق") || nq.includes("sunrise")) {
      base.unshift({
        id: "secret-sunrise",
        group: "actions",
        label: lang === "ar" ? "إعادة الشروق" : "Replay Sunrise",
        hint: lang === "ar" ? "مقدّمة الموقع" : "Opening Intro",
        onSelect: () => {
          setOpen(false);
          triggerSunrise();
        },
      });
    }
    if (
      nq.includes("اسرار") ||
      nq.includes("تفاصيل خفيه") ||
      nq.includes("secrets") ||
      nq.includes("easter egg") ||
      nq.includes("easter eggs")
    ) {
      base.unshift({
        id: "secret-guide",
        group: "nav",
        label: lang === "ar" ? "تفاصيل خفية" : "Hidden Details",
        hint: lang === "ar" ? "دليل الأسرار" : "/credits#secrets",
        onSelect: () => {
          setOpen(false);
          router.push(localizePath("/credits#secrets"));
        },
      });
    }
    // TOP SECRET: exact match only — never appears in partial search or default list
    if (
      nq === "topsecret" ||
      nq === "top secret" ||
      nq === "classified" ||
      nq === "سري للغايه"
    ) {
      base.unshift({
        id: "secret-top-secret",
        group: "actions",
        label: lang === "ar" ? "سري للغاية" : "TOP SECRET",
        hint: lang === "ar" ? "ممنوع الضغط" : "Do Not Press",
        onSelect: () => {
          setOpen(false);
          emitSecret("open", "top-secret", "palette");
        },
      });
    }
    if (nq === "honest" || nq.includes("صراحه")) {
      base.unshift({
        id: "secret-honest",
        group: "actions",
        label: lang === "ar" ? "مترجم الصراحة المطلقة" : "Honest Mode",
        hint: lang === "ar" ? "بدون دبلوماسية" : "No PR Filter",
        onSelect: () => {
          setOpen(false);
          emitSecret("toggle", "honest", "palette");
        },
      });
    }
    if (nq === "bug" || nq.includes("حشره") || nq.includes("خطا") || nq.includes("لعبه") || nq.includes("سهر")) {
      base.unshift({
        id: "secret-bug-whack",
        group: "actions",
        label: lang === "ar" ? "اضرب الحشرة" : "Bug Whack",
        hint: lang === "ar" ? "15 ثانية" : "15s Mini-Game",
        onSelect: () => {
          setOpen(false);
          emitSecret("open", "bug-whack", "palette");
        },
      });
    }
    if (nq === "client" || nq.includes("عميل")) {
      base.unshift({
        id: "secret-client-feedback",
        group: "actions",
        label: lang === "ar" ? "محاكي العميل المستفز" : "Client Feedback Mode",
        hint: lang === "ar" ? "طلبات اللحظة الأخيرة" : "Last-Minute Edits",
        onSelect: () => {
          setOpen(false);
          emitSecret("open", "client-feedback", "palette");
        },
      });
    }
    // Never hijack "راديو" / "radio" above Shams Radio app
    if (nq.includes("404") || nq === "fm" || nq === "404.0") {
      base.unshift({
        id: "secret-radio-404",
        group: "actions",
        label: lang === "ar" ? "راديو 404.0 FM" : "404.0 FM Radio",
        hint: lang === "ar" ? "إذاعة السهرانين" : "Signal Receiver",
        onSelect: () => {
          setOpen(false);
          emitSecret("open", "radio-404", "palette");
        },
      });
    } else if (nq === "radio" || nq.includes("راديو")) {
      base.push({
        id: "secret-radio-404",
        group: "actions",
        label: lang === "ar" ? "راديو 404.0 FM" : "404.0 FM Radio",
        hint: lang === "ar" ? "إذاعة السهرانين" : "Signal Receiver",
        onSelect: () => {
          setOpen(false);
          emitSecret("open", "radio-404", "palette");
        },
      });
    }
    if (nq.includes("overthink") || nq === "stats" || nq.includes("فضول")) {
      base.unshift({
        id: "secret-overthinker",
        group: "actions",
        label: lang === "ar" ? "عدّاد الفضول" : "Overthinker HUD",
        hint: lang === "ar" ? "محلي 100%" : "100% Local",
        onSelect: () => {
          setOpen(false);
          emitSecret("open", "overthinker", "palette");
        },
      });
    }
    return base;
  }, [items, lang, localizePath, query, router]);

  const orbitItems: OrbitItem[] = useMemo(() => {
    const appOrbits: OrbitItem[] = apps.map((app) => {
      const content = getLocalizedApp(app, lang);
      return {
        id: `orbit-${app.id}`,
        label: content.name,
        hint: `${app.version} · ${app.platforms
          .map((p) => content.platformLabels?.[p] ?? p)
          .join(" / ")}`,
        accent: app.accentColor,
        icon: <GeometricMotif variant={app.motif} className="h-full w-full" />,
        onSelect: () => {
          setOpen(false);
          router.push(localizePath(`/apps/${app.id}`));
        },
      };
    });

    return [
      ...appOrbits,
      {
        id: "orbit-support",
        label: lang === "ar" ? "مركز الدعم" : "Support",
        hint: "/support",
        icon: <LifeBuoy className="h-5 w-5 text-terracotta" />,
        onSelect: () => {
          setOpen(false);
          router.push(localizePath("/support"));
        },
      },
      {
        id: "orbit-verify",
        label: lang === "ar" ? "التحقق من الملفات" : "Verify",
        hint: "SHA-256",
        icon: <ShieldCheck className="h-5 w-5 text-terracotta" />,
        onSelect: () => {
          setOpen(false);
          router.push(localizePath("/verify"));
        },
      },
      {
        id: "orbit-theme",
        label:
          theme === "daylight"
            ? lang === "ar"
              ? "التبديل للغسق"
              : "Switch to Dusk"
            : lang === "ar"
            ? "التبديل للضحى"
            : "Switch to Daylight",
        hint:
          theme === "daylight"
            ? lang === "ar"
              ? "الحالي: الضحى"
              : "Current: Daylight"
            : lang === "ar"
            ? "الحالي: الغسق"
            : "Current: Dusk",
        icon:
          theme === "daylight" ? (
            <Sun className="h-5 w-5 text-terracotta" />
          ) : (
            <Moon className="h-5 w-5 text-terracotta" />
          ),
        onSelect: () => {
          toggleTheme();
          setOpen(false);
        },
      },
    ];
  }, [apps, lang, localizePath, router, theme, toggleTheme]);

  const canUseOrbit =
    isDesktop && perfMode !== "minimal" && perfMode !== "pending";
  const showOrbit = canUseOrbit && !query.trim();

  // Keep focus on whichever input is mounted when switching between orbit and list
  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => {
      if (showOrbit) {
        orbitInputRef.current?.focus();
      } else {
        inputRef.current?.focus();
      }
    }, 20);
    return () => clearTimeout(timer);
  }, [open, showOrbit]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    } else if (showOrbit && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
      e.preventDefault();
      const isRtl = lang === "ar";
      const step =
        e.key === "ArrowRight" ? (isRtl ? -1 : 1) : isRtl ? 1 : -1;
      setOrbitIndex((prev) =>
        orbitItems.length
          ? (prev + step + orbitItems.length) % orbitItems.length
          : 0
      );
    } else if (showOrbit && e.key === "Enter" && orbitItems[orbitIndex]) {
      e.preventDefault();
      orbitItems[orbitIndex].onSelect();
    } else if (!showOrbit && e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length ? (prev + 1) % filtered.length : 0
      );
    } else if (!showOrbit && e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
      );
    } else if (!showOrbit && e.key === "Enter" && filtered[activeIndex]) {
      e.preventDefault();
      filtered[activeIndex].onSelect();
    } else if (e.key === "Tab") {
      // Keep focus trapped inside the active search input while open
      e.preventDefault();
      if (showOrbit) {
        orbitInputRef.current?.focus();
      } else {
        inputRef.current?.focus();
      }
    }
  };

  if (!open && !mounted) return null;

  const visible = open && entered;

  const GROUP_LABELS: Record<PaletteItem["group"], string> = {
    apps: lang === "ar" ? "التطبيقات" : "Applications",
    nav: lang === "ar" ? "التنقل والصفحات" : "Navigation & Pages",
    actions: lang === "ar" ? "إجراءات سريعة" : "Quick Actions",
  };

  return (
    <div
      className={`palette-motion fixed inset-0 z-[75] flex justify-center p-4 bg-umber/65 backdrop-blur-sm transition-opacity ease-out ${
        canUseOrbit ? "items-center" : "items-start pt-[14vh]"
      } ${
        visible
          ? "opacity-100 duration-200"
          : "opacity-0 duration-[160ms] pointer-events-none"
      }`}
      onClick={() => setOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
    >
      <div
        ref={dialogPanelRef}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
        className={`palette-motion relative overflow-hidden border border-hairline bg-page/95 text-ink shadow-2xl transition-[width,height,border-radius,opacity,transform] duration-[320ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          canUseOrbit
            ? showOrbit
              ? "h-[420px] w-[420px] rounded-[210px]"
              : "h-[min(520px,74vh)] w-[576px] max-w-[calc(100vw-2rem)] rounded-2xl"
            : "w-full max-w-xl rounded-2xl"
        } ${
          visible
            ? "opacity-100 scale-100 translate-y-0"
            : canUseOrbit
            ? "opacity-0 scale-[0.88] translate-y-1"
            : "opacity-0 scale-[0.97] translate-y-2"
        }`}
      >
        {canUseOrbit && (
          <CommandPaletteOrbit
            items={orbitItems}
            activeIndex={orbitIndex}
            onHover={setOrbitIndex}
            onClose={() => setOpen(false)}
            query={query}
            onQueryChange={(val) => {
              setQuery(val);
              setActiveIndex(0);
            }}
            inputRef={orbitInputRef}
            placeholder={t.palette.placeholder}
            isAr={lang === "ar"}
            active={visible && showOrbit}
          />
        )}

        <div
          className={`palette-motion flex h-full w-full flex-col transition-[opacity,transform] duration-[240ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
            canUseOrbit
              ? showOrbit
                ? "opacity-0 scale-95 pointer-events-none"
                : "opacity-100 scale-100"
              : "opacity-100"
          }`}
        >
        {/* Search Header */}
        <div className="flex items-center gap-3 border-b border-hairline px-5 py-4 shrink-0">
          <Search className="h-4 w-4 text-terracotta shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            tabIndex={showOrbit ? -1 : 0}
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
        <div
          data-lenis-prevent
          className={`overflow-y-auto overscroll-contain p-2.5 space-y-1 ${
            canUseOrbit ? "flex-1 min-h-0" : "max-h-[52vh]"
          }`}
        >
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-10 px-4 text-center">
              <svg
                viewBox="0 0 64 64"
                className="h-10 w-10 text-terracotta/80"
                fill="none"
                aria-hidden="true"
              >
                <circle cx="32" cy="32" r="24" stroke="var(--nf-orbit)" strokeWidth="1" strokeDasharray="3 5" />
                <circle cx="32" cy="32" r="14" stroke="var(--nf-orbit)" strokeWidth="1" />
                <line x1="32" y1="6" x2="32" y2="58" stroke="var(--nf-orbit-soft)" strokeWidth="0.9" />
                <line x1="6" y1="32" x2="58" y2="32" stroke="var(--nf-orbit-soft)" strokeWidth="0.9" />
                <circle cx="44" cy="20" r="2.6" fill="var(--nf-accent)" />
                <circle cx="32" cy="32" r="2" fill="var(--nf-accent)" opacity="0.5" />
              </svg>
              <p className="max-w-xs text-xs leading-relaxed text-ink-2">
                {lang === "ar" ? (
                  <>
                    لم يلتقط الأسطرلاب نتائج لـ{" "}
                    <span className="font-mono text-terracotta">
                      &ldquo;{query.trim()}&rdquo;
                    </span>
                    . جرّب كلمة أقرب.
                  </>
                ) : (
                  <>
                    The astrolabe caught no signal for{" "}
                    <span className="font-mono text-terracotta">
                      &ldquo;{query.trim()}&rdquo;
                    </span>
                    . Try a closer term.
                  </>
                )}
              </p>
            </div>
          ) : (
            filtered.map((item, idx) => {
              const isSelected = idx === activeIndex;
              const showGroupHeader =
                idx === 0 || filtered[idx - 1].group !== item.group;
              return (
                <Fragment key={item.id}>
                  {showGroupHeader && (
                    <p
                      className={`px-4 pb-1 font-mono text-[10px] uppercase tracking-[0.18em] text-terracotta ${
                        idx === 0 ? "pt-1" : "pt-3"
                      }`}
                    >
                      {GROUP_LABELS[item.group]}
                    </p>
                  )}
                  <button
                    ref={isSelected ? activeItemRef : null}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={item.onSelect}
                    className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-start transition-[background-color,color,transform] duration-150 cursor-pointer ${
                      isSelected
                        ? "bg-terracotta/12 text-ink ltr:translate-x-1 rtl:-translate-x-1"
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
                        <span
                          className={`h-1.5 w-1.5 rounded-full bg-terracotta transition-all duration-150 ${
                            isSelected
                              ? "scale-[1.6] shadow-[0_0_8px_2px_rgba(220,107,65,0.55)]"
                              : "opacity-50"
                          }`}
                        />
                      )}
                      <span>{item.label}</span>
                    </span>
                    <span className="flex items-center gap-2 font-mono text-[11px] text-ink-3">
                      {item.hint && <span>{item.hint}</span>}
                      <ArrowUpRight
                        className={`h-3.5 w-3.5 transition-all duration-150 ${
                          isSelected
                            ? "opacity-100 text-terracotta -translate-y-0.5"
                            : "opacity-50"
                        }`}
                      />
                    </span>
                  </button>
                </Fragment>
              );
            })
          )}
        </div>

        {/* Footer Hint */}
        <div className="shrink-0 flex items-center justify-between gap-3 border-t border-hairline bg-elevated/45 px-5 py-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-3">
          <span>{t.palette.escHint}</span>
          <span className="hidden sm:inline text-terracotta/80">
            {lang === "ar" ? "جرّب كلمات شمسية" : "Try solar words"}
          </span>
        </div>
        </div>
      </div>
    </div>
  );
}
