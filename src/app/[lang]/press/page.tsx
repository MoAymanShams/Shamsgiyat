"use client";

import { useRef, useState } from "react";
import { Check, Copy, Download } from "lucide-react";
import { EditorialPageShell } from "@/components/EditorialPageShell";
import { useLanguage } from "@/components/LanguageProvider";
import { getLocalizedApp, SHAMS_APPS } from "@/data/apps";
import { GeometricMotif } from "@/components/GeometricMotif";
import { copyToClipboard } from "@/lib/clipboard";

const PALETTE_SWATCHES = [
  { name: "Sun Cream", hex: "#FAF0DC" },
  { name: "Warm Sand", hex: "#F4E4C8" },
  { name: "Peach Horizon", hex: "#F4C7A1" },
  { name: "Terracotta", hex: "#DC6B41" },
  { name: "Deep Espresso", hex: "#6E2E1D" },
  { name: "Umber Ink", hex: "#2E130B" },
];

export default function PressPage() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const svgContainerRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const copyHex = async (hex: string) => {
    const ok = await copyToClipboard(hex);
    if (!ok) return;
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 1500);
  };

  const downloadSvg = (appId: string) => {
    const svgEl = svgContainerRefs.current[appId]?.querySelector("svg");
    if (!svgEl) return;
    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(svgEl);
    const blob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${appId}-emblem.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadPng = (appId: string) => {
    const svgEl = svgContainerRefs.current[appId]?.querySelector("svg");
    if (!svgEl) return;
    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(svgEl);
    const svgBlob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
    const svgUrl = URL.createObjectURL(svgBlob);

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 1024;
      canvas.height = 1024;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0, 1024, 1024);
        canvas.toBlob((pngBlob) => {
          if (!pngBlob) return;
          const pngUrl = URL.createObjectURL(pngBlob);
          const a = document.createElement("a");
          a.href = pngUrl;
          a.download = `${appId}-1024.png`;
          a.click();
          URL.revokeObjectURL(pngUrl);
        }, "image/png");
      }
      URL.revokeObjectURL(svgUrl);
    };
    img.src = svgUrl;
  };

  return (
    <EditorialPageShell
      index="10"
      eyebrow={isAr ? "حقيبة الصحافة والهوية" : "Press Kit & Brand"}
      title={isAr ? "الهوية البصرية والشعارات" : "Press Kit & Brand Assets"}
      subtitle={
        isAr
          ? "الألوان الرسمية، الخطوط، وأيقونات التطبيقات جاهزة للتحميل الفوري بصيغ SVG و PNG (1024px)."
          : "Official Shamsgiyat color palette and downloadable SVG / 1024px PNG emblems for press and reviewers."
      }
    >
      <div className="space-y-12">
        {/* Palette Swatches */}
        <section>
          <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-terracotta mb-4">
            {isAr ? "لوحة الألوان الرسمية" : "Official Color Palette"}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
            {PALETTE_SWATCHES.map((swatch) => (
              <button
                key={swatch.hex}
                type="button"
                onClick={() => copyHex(swatch.hex)}
                className="group rounded-2xl border border-hairline bg-card p-3 text-start hover:border-terracotta transition-colors cursor-pointer"
              >
                <div
                  className="h-16 w-full rounded-xl border border-hairline mb-3"
                  style={{ backgroundColor: swatch.hex }}
                />
                <div className="font-serif text-sm font-medium text-ink">
                  {swatch.name}
                </div>
                <div className="flex items-center justify-between font-mono text-[11px] text-ink-3 mt-1">
                  <span>{swatch.hex}</span>
                  {copiedHex === swatch.hex ? (
                    <Check className="h-3 w-3 text-terracotta" />
                  ) : (
                    <Copy className="h-3 w-3 opacity-50 group-hover:opacity-100" />
                  )}
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Brand & App Motifs with Live SVG & PNG Export */}
        <section>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-terracotta">
              {isAr ? "أيقونات التطبيقات والشعار" : "Brand & App Emblems"}
            </h2>
            <a
              href="/icon.svg"
              download="shams-studio-icon.svg"
              className="inline-flex items-center gap-2 rounded-full border border-hairline bg-card px-4 py-1.5 font-mono text-[11px] text-ink hover:border-terracotta hover:text-terracotta transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{isAr ? "تحميل شعار الاستوديو SVG" : "Download Studio SVG"}</span>
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
            {SHAMS_APPS.map((app) => {
              const content = getLocalizedApp(app, lang);
              return (
                <div
                  key={app.id}
                  className="rounded-2xl border border-hairline bg-card p-4 flex flex-col justify-between"
                >
                  <div>
                    <div
                      ref={(el) => {
                        svgContainerRefs.current[app.id] = el;
                      }}
                      className="overflow-hidden rounded-xl aspect-square mb-3"
                    >
                      <GeometricMotif variant={app.motif} />
                    </div>
                    <div className="font-serif text-lg font-medium text-ink">
                      {content.name}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => downloadSvg(app.id)}
                      className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg border border-hairline bg-page py-1.5 font-mono text-[10px] uppercase text-ink hover:border-terracotta hover:text-terracotta transition-colors cursor-pointer"
                    >
                      <Download className="h-3 w-3" />
                      <span>SVG</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadPng(app.id)}
                      className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg border border-hairline bg-page py-1.5 font-mono text-[10px] uppercase text-ink hover:border-terracotta hover:text-terracotta transition-colors cursor-pointer"
                    >
                      <Download className="h-3 w-3" />
                      <span>PNG</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </EditorialPageShell>
  );
}
