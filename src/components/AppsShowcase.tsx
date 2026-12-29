"use client";

import { useEffect, useRef, useState } from "react";
import { LocalizedLink as Link } from "@/components/LocalizedLink";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Download } from "lucide-react";
import {
  CATEGORY_LABELS,
  getLocalizedApp,
  type AppCategory,
  type AppRelease,
} from "@/data/apps";
import { GeometricMotif } from "@/components/GeometricMotif";
import { AppDetailModal } from "@/components/AppDetailModal";
import { useLanguage } from "@/components/LanguageProvider";
import { useApps } from "@/components/AppReleasesProvider";

gsap.registerPlugin(ScrollTrigger);

const CATEGORIES: ("All" | AppCategory)[] = [
  "All",
  "Faith",
  "Media",
  "Creative",
  "Education",
];

function AppCard({
  app,
  onSelect,
}: {
  app: AppRelease;
  onSelect: (app: AppRelease) => void;
}) {
  const motifRef = useRef<HTMLDivElement>(null);
  const { lang, t } = useLanguage();
  const content = getLocalizedApp(app, lang);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = motifRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rect = el.getBoundingClientRect();
    const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -10;
    const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 10;

    gsap.to(el, {
      rotateX: rx,
      rotateY: ry,
      transformPerspective: 800,
      duration: 0.4,
      ease: "power2.out",
    });
  };

  const handleMouseLeave = () => {
    const el = motifRef.current;
    if (!el) return;
    gsap.to(el, {
      rotateX: 0,
      rotateY: 0,
      duration: 0.6,
      ease: "power3.out",
    });
  };

  return (
    <article
      onClick={() => onSelect(app)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      data-cursor="inspect"
      className="app-card group relative flex flex-col justify-between rounded-2xl border border-hairline bg-card p-6 sm:p-8 transition-all duration-500 hover:border-terracotta/60 hover:bg-card-hover hover:shadow-[0_24px_60px_-24px_rgba(220,107,65,0.28)] cursor-pointer"
    >
      <div>
        {/* Top Metadata Row */}
        <div className="flex items-center justify-between gap-4 pb-5 border-b border-hairline">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-terracotta font-bold">
              {app.index}
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-3">
              {content.categoryLabel}
            </span>
          </div>
          <div className="flex items-center gap-2 font-mono text-[11px] text-ink-2">
            <span className="rounded-full border border-hairline bg-page px-2.5 py-0.5">
              {app.version}
            </span>
            <span className="text-ink-3">{app.size}</span>
          </div>
        </div>

        {/* Motif + Copy */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
          <div
            ref={motifRef}
            className="sm:col-span-5 overflow-hidden rounded-xl border border-hairline aspect-square bg-page will-change-transform"
          >
            <GeometricMotif
              variant={app.motif}
              className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-105"
            />
          </div>

          <div className="sm:col-span-7 flex flex-col justify-between">
            <h3 className="font-serif text-3xl font-medium text-ink group-hover:text-terracotta transition-colors">
              {content.name}
            </h3>
            <p className="mt-2 text-sm font-medium text-ink-2">
              {content.tagline}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-ink-3 line-clamp-3">
              {content.description}
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Platform & Action Row */}
      <div className="mt-7 pt-5 border-t border-hairline flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5">
          {app.platforms.map((platform) => (
            <span
              key={platform}
              className="rounded-md bg-page border border-hairline px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-2"
            >
              {content.platformLabels?.[platform] ?? platform}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <Link
            href={`/apps/${app.id}`}
            aria-label={`${t.apps.openPage}: ${content.name}`}
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center min-h-[44px] sm:min-h-0 px-1 sm:px-0 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-3 hover:text-terracotta transition-colors"
          >
            {t.apps.openPage} →
          </Link>
          <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-ink group-hover:text-terracotta transition-colors">
            <Download className="h-3.5 w-3.5" />
            <span>{t.apps.inspect}</span>
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </div>
    </article>
  );
}

export function AppsShowcase() {
  const [selectedCategory, setSelectedCategory] = useState<"All" | AppCategory>(
    "All"
  );
  const [displayedCategory, setDisplayedCategory] = useState<
    "All" | AppCategory
  >("All");
  const [activeApp, setActiveApp] = useState<AppRelease | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const isFirstCategoryRender = useRef(true);
  const { lang, t } = useLanguage();

  const apps = useApps();
  const filteredApps =
    displayedCategory === "All"
      ? apps
      : apps.filter((app) => app.category === displayedCategory);

  const handleCategoryChange = (category: "All" | AppCategory) => {
    if (category === selectedCategory) return;
    setSelectedCategory(category);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplayedCategory(category);
      return;
    }

    gsap.to(".apps-grid", {
      opacity: 0,
      y: 14,
      duration: 0.2,
      ease: "power2.in",
      onComplete: () => {
        setDisplayedCategory(category);
      },
    });
  };

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(".apps-header-reveal", {
        y: 28,
        duration: 0.8,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 88%",
          once: true,
        },
      });

      gsap.from(".apps-rule-draw", {
        scaleX: 0,
        transformOrigin: "center",
        duration: 0.9,
        ease: "power3.inOut",
        clearProps: "transform",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 86%",
          once: true,
        },
      });

      gsap.from(".app-card", {
        y: 44,
        scale: 0.97,
        duration: 0.85,
        stagger: 0.12,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".apps-grid",
          start: "top 92%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Smooth two-phase GSAP transition whenever displayedCategory updates
  useEffect(() => {
    if (isFirstCategoryRender.current) {
      isFirstCategoryRender.current = false;
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".apps-grid",
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.35,
          ease: "power3.out",
          clearProps: "transform,opacity",
        }
      );

      gsap.fromTo(
        ".app-card",
        { y: 24, opacity: 0, scale: 0.97 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.5,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,opacity",
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [displayedCategory]);

  return (
    <section
      id="apps"
      ref={sectionRef}
      className="relative py-24 sm:py-32 border-b border-hairline"
    >
      <div className="mx-auto max-w-7xl px-6 sm:px-10">
        {/* Section Header + Filter Bar */}
        <div className="relative flex flex-col md:flex-row md:items-end justify-between gap-8 pb-12">
          <div className="apps-header-reveal">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-terracotta mb-3">
              {t.apps.eyebrow}
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl font-medium text-ink leading-tight">
              {t.apps.titleStart}
              <span className="italic text-ink-2">{t.apps.titleAccent}</span>
            </h2>
          </div>

          {/* Category Filter Pills */}
          <div className="apps-header-reveal flex flex-wrap gap-2">
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleCategoryChange(category)}
                  data-cursor="magnetic"
                  className={`rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] transition-all duration-300 cursor-pointer ${
                    active
                      ? "bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)]"
                      : "border border-hairline bg-card text-ink-2 hover:border-terracotta hover:text-ink"
                  }`}
                >
                  {CATEGORY_LABELS[category][lang]}
                </button>
              );
            })}
          </div>
          <div className="apps-rule-draw absolute bottom-0 inset-x-0 h-px bg-[var(--border-hairline)]" />
        </div>

        {/* Apps Editorial Grid */}
        <div className="apps-grid mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
          {filteredApps.map((app) => (
            <AppCard key={app.id} app={app} onSelect={setActiveApp} />
          ))}
        </div>
      </div>

      {/* App Detail & Download Drawer */}
      <AppDetailModal app={activeApp} onClose={() => setActiveApp(null)} />
    </section>
  );
}
