"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, ChevronDown, Copy, Eye, EyeOff, Play, Sparkles } from "lucide-react";
import { EditorialPageShell } from "@/components/EditorialPageShell";
import { FloatingToast } from "@/components/FloatingToast";
import { LocalizedLink as Link } from "@/components/LocalizedLink";
import { useLanguage } from "@/components/LanguageProvider";
import { copyToClipboard } from "@/lib/clipboard";
import { SOLAR_SECRETS } from "@/lib/solar";

const TECH_STACK = [
  {
    name: "Next.js 16",
    roleAr: "إطار العمل والتوليد الثابت (App Router & Turbopack)",
    roleEn: "App Router framework & static prerendering",
  },
  {
    name: "React 19",
    roleAr: "مكونات الواجهة والتفاعل",
    roleEn: "UI component architecture",
  },
  {
    name: "Tailwind CSS 4",
    roleAr: "نظام التصميم، الألوان، ودعم RTL/LTR المنطقي",
    roleEn: "Design tokens & logical RTL/LTR styling",
  },
  {
    name: "GSAP & Lenis",
    roleAr: "الحركات السينمائية والتمرير السلس",
    roleEn: "Motion choreography & smooth scrolling",
  },
  {
    name: "Three.js",
    roleAr: "المشاهد البصرية التفاعلية ثلاثية الأبعاد",
    roleEn: "Subtle interactive WebGL scenes",
  },
  {
    name: "Lucide Icons",
    roleAr: "مجموعة الأيقونات الدقيقة الموحّدة",
    roleEn: "Crisp, consistent iconography",
  },
];

const TYPE_CREDITS = [
  {
    name: "Thmanyah Serif Display / Text / Sans",
    roleAr: "العناوين والنصوص والواجهات العربية",
    roleEn: "Arabic display, editorial body, and UI",
  },
  {
    name: "Cormorant Garamond",
    roleAr: "العناوين التحريرية الإنجليزية",
    roleEn: "Latin editorial serif headings",
  },
  {
    name: "Plus Jakarta Sans",
    roleAr: "نصوص الواجهة الإنجليزية",
    roleEn: "Latin interface & body typography",
  },
  {
    name: "Space Mono",
    roleAr: "الإصدارات وبصمات SHA-256 والبيانات التقنية",
    roleEn: "Versions, SHA-256 hashes & metadata",
  },
];

export default function CreditsPage() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const [secretsOpen, setSecretsOpen] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);
  const [lastCopiedCmd, setLastCopiedCmd] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const syncHash = () => {
      if (window.location.hash === "#secrets") {
        setSecretsOpen(true);
      }
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => {
      window.removeEventListener("hashchange", syncHash);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyCommand = async (cmd: string) => {
    const ok = await copyToClipboard(cmd);
    if (!ok) return;
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    setCopiedCmd(cmd);
    setLastCopiedCmd(cmd);
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedCmd(null);
      copyTimerRef.current = null;
    }, 1800);
  };

  const handleSelectAll = () => {
    const selection = window.getSelection();
    if (!selection) return;
    const range = document.createRange();
    range.selectNodeContents(document.body);
    selection.removeAllRanges();
    selection.addRange(range);
  };

  return (
    <EditorialPageShell
      index="13"
      eyebrow={isAr ? "البطاقة الفنية والتقدير" : "Colophon & Thanks"}
      title={isAr ? "البطاقة الفنية والشكر" : "Credits & Colophon"}
      subtitle={
        isAr
          ? "توثيق بسيط للأدوات المفتوحة المصدر والخطوط التي ساهمت في بناء هذا الموقع، ولكل من دعَمنا بملاحظة أو تجربة."
          : "A quiet acknowledgment of the open-source tools, typefaces, and people who helped bring Shamsgiyat to life."
      }
    >
      <div className="space-y-12">
        {/* Stack */}
        <section className="space-y-4">
          <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-terracotta">
            {isAr ? "01 · التقنيات الأساسية" : "01 · Core Stack"}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {TECH_STACK.map((item, idx) => (
              <div
                key={item.name}
                style={{ animationDelay: `${idx * 45}ms` }}
                className="faq-item-enter rounded-2xl border border-hairline bg-card p-5 space-y-1.5"
              >
                <div className="font-mono text-sm font-bold text-ink">
                  {item.name}
                </div>
                <p className="text-xs leading-relaxed text-ink-3">
                  {isAr ? item.roleAr : item.roleEn}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Typography */}
        <section className="space-y-4 border-t border-hairline pt-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-terracotta">
              {isAr ? "02 · الخطوط المعتمدة" : "02 · Typography"}
            </h2>
            <Link
              href="/press"
              className="inline-flex items-center gap-1 font-mono text-[11px] text-ink-2 hover:text-terracotta transition-colors"
            >
              <span>{isAr ? "معاينة العينات الحية" : "View Live Specimens"}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {TYPE_CREDITS.map((font, idx) => (
              <div
                key={font.name}
                style={{ animationDelay: `${120 + idx * 45}ms` }}
                className="faq-item-enter rounded-2xl border border-hairline bg-elevated/45 p-5 space-y-1.5"
              >
                <div className="font-mono text-xs font-bold text-ink">
                  {font.name}
                </div>
                <p className="text-xs text-ink-3">
                  {isAr ? font.roleAr : font.roleEn}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Special Thanks */}
        <section
          style={{ animationDelay: "220ms" }}
          className="faq-item-enter rounded-2xl border border-hairline bg-card p-6 sm:p-8 space-y-3"
        >
          <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-terracotta">
            {isAr ? "03 · شكر وتقدير" : "03 · Thank You"}
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-ink-2 max-w-3xl">
            {isAr
              ? "خالص الشكر لكل مستخدم ومختبِر شاركنا بلاغاً، ملاحظة تصميمية، أو كلمة طيبة ساعدتنا في تحسين «وتزودوا» و«راديو شمس» و«خيال» و«بصيرة»."
              : "Sincere thanks to every user and tester who shared a bug report, design note, or kind word that helped refine Watazawwadu, Shams Radio, Khayal, and Baseera."}
          </p>
        </section>

        {/* Collapsible Hidden Details / Easter Eggs */}
        <section
          id="secrets"
          style={{ animationDelay: "260ms" }}
          className="faq-item-enter scroll-mt-28 rounded-2xl border border-hairline bg-elevated/35 overflow-hidden"
        >
          <button
            type="button"
            onClick={() => setSecretsOpen((prev) => !prev)}
            aria-expanded={secretsOpen}
            className="flex w-full items-center justify-between gap-4 px-6 py-5 sm:px-8 text-start hover:bg-elevated/60 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <Sparkles className="h-4 w-4 text-terracotta shrink-0" aria-hidden="true" />
              <div>
                <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-terracotta">
                  {isAr
                    ? "04 · تفاصيل خفية"
                    : "04 · Hidden Details"}
                </h2>
                <p className="mt-1 text-xs text-ink-3">
                  {isAr
                    ? "للفضوليين فقط — ظواهر شمسية وتفاعلات صغيرة مخبأة داخل الموقع."
                    : "For the curious — quiet solar phenomena and interactions tucked across the site."}
                </p>
              </div>
            </div>
            <ChevronDown
              className={`h-4 w-4 text-ink-3 shrink-0 transition-transform duration-200 ${
                secretsOpen ? "rotate-180 text-terracotta" : ""
              }`}
              aria-hidden="true"
            />
          </button>

          <div
            aria-hidden={!secretsOpen}
            className={`grid transition-[grid-template-rows,opacity] duration-[360ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
              secretsOpen
                ? "grid-rows-[1fr] opacity-100"
                : "grid-rows-[0fr] opacity-0 pointer-events-none"
            }`}
          >
            <div className="overflow-hidden">
              <div className="border-t border-hairline p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {SOLAR_SECRETS.map((item, idx) => {
                  const isRevealed = Boolean(revealedIds[item.id]);
                  const canPlayHere = Boolean(item.action) && item.id !== "total-eclipse";
                  const isLastOdd =
                    SOLAR_SECRETS.length % 2 === 1 && idx === SOLAR_SECRETS.length - 1;
                  return (
                    <div
                      key={item.id}
                      className={`rounded-xl border border-hairline bg-card p-5 flex flex-col justify-between gap-4 ${
                        isLastOdd ? "sm:col-span-2" : ""
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-serif text-base font-semibold text-ink">
                            {isAr ? item.titleAr : item.titleEn}
                          </span>
                          <span
                            dir={isAr ? "rtl" : "ltr"}
                            className="rounded-full border border-hairline px-2.5 py-0.5 font-mono text-[10px] text-ink-3 shrink-0"
                          >
                            {isAr ? item.surfaceAr : item.surface}
                          </span>
                        </div>
                        <p className="text-xs leading-relaxed text-ink-2">
                          {isAr ? item.clueAr : item.clueEn}
                        </p>
                      </div>

                      <div>
                        <div
                          aria-hidden={!isRevealed}
                          className={`grid transition-[grid-template-rows,opacity,transform,margin] duration-[320ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                            isRevealed
                              ? "grid-rows-[1fr] opacity-100 translate-y-0 mb-2.5"
                              : "grid-rows-[0fr] opacity-0 -translate-y-1 mb-0 pointer-events-none"
                          }`}
                        >
                          <div className="overflow-hidden">
                            <div className="rounded-lg border border-terracotta/25 bg-terracotta/8 px-3 py-2 flex flex-wrap items-center gap-2 text-[11px] text-terracotta">
                              <span className="font-sans">
                                {isAr ? item.triggerAr : item.triggerEn}
                              </span>
                              {item.commands?.map((cmd) => {
                                if (cmd === "Ctrl+A" || cmd === "Alt+H") {
                                  const isSelect = cmd === "Ctrl+A";
                                  return (
                                    <button
                                      key={cmd}
                                      type="button"
                                      dir="ltr"
                                      tabIndex={isRevealed ? 0 : -1}
                                      onClick={
                                        isSelect
                                          ? handleSelectAll
                                          : () =>
                                              window.dispatchEvent(
                                                new CustomEvent("shams:secret-toggle", {
                                                  detail: { id: "honest", source: "credits" },
                                                })
                                              )
                                      }
                                      title={
                                        isSelect
                                          ? isAr
                                            ? "اضغط لتحديد الصفحة كلها"
                                            : "Click to select the whole page"
                                          : isAr
                                          ? "اضغط لتشغيل وضع الصراحة"
                                          : "Click to toggle Honest Mode"
                                      }
                                      className="inline-flex items-center gap-1.5 rounded bg-page/75 border border-terracotta/25 px-2 py-0.5 font-mono text-[10px] text-terracotta hover:bg-page hover:border-terracotta/55 transition-colors cursor-pointer"
                                    >
                                      <kbd className="font-mono">{cmd}</kbd>
                                    </button>
                                  );
                                }
                                const isCopied = copiedCmd === cmd;
                                return (
                                  <button
                                    key={cmd}
                                    type="button"
                                    dir="ltr"
                                    tabIndex={isRevealed ? 0 : -1}
                                    onClick={() => handleCopyCommand(cmd)}
                                    title={isAr ? "اضغط للنسخ" : "Click to copy"}
                                    className="inline-flex items-center gap-1.5 rounded bg-page/75 border border-terracotta/25 px-2 py-0.5 font-mono text-[10px] text-terracotta hover:bg-page hover:border-terracotta/55 transition-colors cursor-pointer"
                                  >
                                    <span>{cmd}</span>
                                    {isCopied ? (
                                      <Check className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                                    ) : (
                                      <Copy className="h-2.5 w-2.5 shrink-0 opacity-65" aria-hidden="true" />
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => toggleReveal(item.id)}
                            aria-expanded={isRevealed}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-hairline px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-2 hover:text-terracotta hover:border-terracotta/40 transition-colors cursor-pointer"
                          >
                            {isRevealed ? (
                              <>
                                <EyeOff className="h-3 w-3" aria-hidden="true" />
                                <span>{isAr ? "إخفاء" : "Hide"}</span>
                              </>
                            ) : (
                              <>
                                <Eye className="h-3 w-3" aria-hidden="true" />
                                <span>{isAr ? "كشف" : "Reveal"}</span>
                              </>
                            )}
                          </button>

                          {canPlayHere && (
                            <button
                              type="button"
                              onClick={item.action}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-terracotta/12 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-terracotta hover:bg-terracotta/20 transition-colors cursor-pointer"
                            >
                              <Play className="h-3 w-3" aria-hidden="true" />
                              <span>{isAr ? "جرّب" : "Try"}</span>
                            </button>
                          )}

                          {item.id === "total-eclipse" && (
                            <Link
                              href="/"
                              className="inline-flex items-center gap-1 rounded-lg bg-terracotta/12 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-terracotta hover:bg-terracotta/20 transition-colors"
                            >
                              <span>{isAr ? "في الرئيسية" : "On Home"}</span>
                              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </div>

      <FloatingToast open={copiedCmd !== null}>
        <Check className="h-3.5 w-3.5 text-terracotta shrink-0" aria-hidden="true" />
        <span>
          {isAr ? "تم النسخ:" : "Copied:"}{" "}
          <code dir="ltr" className="font-mono text-[11px]">
            {lastCopiedCmd}
          </code>
        </span>
      </FloatingToast>
    </EditorialPageShell>
  );
}
