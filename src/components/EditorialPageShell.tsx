"use client";

import { useEffect, useRef, useState } from "react";
import { LocalizedLink as Link } from "@/components/LocalizedLink";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useLanguage } from "@/components/LanguageProvider";
import { stripLocale } from "@/lib/i18n-routing";

interface EditorialPageShellProps {
  index: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

const SIBLING_PAGES = [
  { href: "/about", en: "About", ar: "عن الاستوديو" },
  { href: "/notes", en: "Notes", ar: "الملاحظات" },
  { href: "/changelog", en: "Changelog", ar: "السجل" },
  { href: "/verify", en: "Verify", ar: "التحقق" },
  { href: "/security", en: "Security", ar: "الأمان" },
  { href: "/contribute", en: "Contribute", ar: "ساهم" },
  { href: "/support", en: "Support", ar: "الدعم" },
  { href: "/privacy", en: "Privacy", ar: "الخصوصية" },
  { href: "/terms", en: "Terms", ar: "الشروط" },
  { href: "/press", en: "Press Kit", ar: "الصحافة" },
  { href: "/credits", en: "Credits", ar: "الشكر" },
];

export function EditorialPageShell({
  index,
  eyebrow,
  title,
  subtitle,
  children,
}: EditorialPageShellProps) {
  const { lang } = useLanguage();
  const pathname = usePathname();
  const normalizedPath = stripLocale(pathname);
  const contentRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [navPill, setNavPill] = useState<{
    left: number;
    width: number;
    height: number;
    top: number;
  } | null>(null);
  const [pillReady, setPillReady] = useState(false);

  const activeHref =
    SIBLING_PAGES.find(
      (p) =>
        normalizedPath === p.href || normalizedPath.startsWith(`${p.href}/`)
    )?.href ?? null;

  useEffect(() => {
    const updatePill = () => {
      if (!activeHref) {
        setNavPill(null);
        return;
      }
      const el = linkRefs.current[activeHref];
      if (!el) return;
      setNavPill({
        left: el.offsetLeft,
        top: el.offsetTop,
        width: el.offsetWidth,
        height: el.offsetHeight,
      });
    };

    updatePill();
    const raf = window.requestAnimationFrame(() => setPillReady(true));
    window.addEventListener("resize", updatePill);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", updatePill);
    };
  }, [activeHref, lang]);

  useEffect(() => {
    if (!activeHref) return;
    const nav = navRef.current;
    const el = linkRefs.current[activeHref];
    if (!nav || !el || nav.scrollWidth <= nav.clientWidth) return;
    el.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }, [activeHref]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(".subpage-header-reveal", {
        y: 22,
        opacity: 0,
        duration: 0.7,
        stagger: 0.07,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    }, contentRef);

    return () => ctx.revert();
  }, [pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-page text-ink transition-colors duration-500">
      <Navbar />

      <main id="main-content" className="flex-1 pt-28 pb-24">
        <div ref={contentRef} className="mx-auto max-w-5xl px-6 sm:px-10">
          {/* Top Bar: Back Link + Sibling Pages Strip */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <Link
              href="/"
              data-cursor="magnetic"
              className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-ink-2 hover:text-terracotta transition-colors shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
              <span>{lang === "ar" ? "العودة للرئيسية" : "Back to Studio"}</span>
            </Link>

            <nav
              ref={navRef}
              aria-label={lang === "ar" ? "صفحات الاستوديو" : "Studio pages"}
              className="relative flex max-w-full items-center gap-0.5 overflow-x-auto rounded-full border border-hairline bg-card/65 p-1 backdrop-blur-sm [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {navPill && (
                <span
                  aria-hidden="true"
                  style={{
                    transform: `translate3d(${navPill.left}px, ${navPill.top}px, 0)`,
                    width: `${navPill.width}px`,
                    height: `${navPill.height}px`,
                  }}
                  className={`pointer-events-none absolute top-0 left-0 rounded-full bg-terracotta shadow-sm motion-reduce:transition-none ${
                    pillReady
                      ? "transition-[transform,width,height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                      : ""
                  }`}
                />
              )}
              {SIBLING_PAGES.map((page) => {
                const active = activeHref === page.href;
                return (
                  <Link
                    key={page.href}
                    ref={(el) => {
                      linkRefs.current[page.href] = el;
                    }}
                    href={page.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative z-10 whitespace-nowrap rounded-full px-3 py-1 font-mono text-[11px] transition-colors duration-200 ${
                      active
                        ? navPill
                          ? "text-cream font-medium"
                          : "bg-terracotta text-cream font-medium"
                        : "text-ink-2 hover:text-ink"
                    }`}
                  >
                    {lang === "ar" ? page.ar : page.en}
                  </Link>
                );
              })}
            </nav>
          </div>

          <header className="mt-8 pb-10 border-b border-hairline">
            <p className="subpage-header-reveal font-mono text-xs uppercase tracking-[0.2em] text-terracotta mb-3">
              {index} / {eyebrow}
            </p>
            <h1 className="subpage-header-reveal font-serif text-4xl sm:text-6xl font-medium leading-[1.06] text-ink">
              {title}
            </h1>
            <p className="subpage-header-reveal mt-4 max-w-2xl text-base sm:text-lg leading-relaxed text-ink-2">
              {subtitle}
            </p>
          </header>

          <div className="mt-12">{children}</div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
