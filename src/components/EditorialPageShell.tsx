"use client";

import { useEffect, useRef } from "react";
import { LocalizedLink as Link } from "@/components/LocalizedLink";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useLanguage } from "@/components/LanguageProvider";

interface EditorialPageShellProps {
  index: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

const SIBLING_PAGES = [
  { href: "/privacy", en: "Privacy", ar: "الخصوصية" },
  { href: "/support", en: "Support", ar: "الدعم" },
  { href: "/terms", en: "Terms", ar: "الشروط" },
  { href: "/changelog", en: "Changelog", ar: "السجل" },
  { href: "/verify", en: "Verify", ar: "التحقق" },
  { href: "/about", en: "About", ar: "عن الاستوديو" },
  { href: "/press", en: "Press Kit", ar: "الصحافة" },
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
  const contentRef = useRef<HTMLDivElement>(null);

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
              aria-label="Studio pages"
              className="flex flex-wrap items-center gap-1.5"
            >
              {SIBLING_PAGES.map((page) => {
                const active = pathname === page.href;
                return (
                  <Link
                    key={page.href}
                    href={page.href}
                    className={`rounded-full px-3 py-1 font-mono text-[11px] transition-all duration-200 ${
                      active
                        ? "bg-terracotta text-cream"
                        : "border border-hairline bg-card text-ink-2 hover:border-terracotta hover:text-ink"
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
