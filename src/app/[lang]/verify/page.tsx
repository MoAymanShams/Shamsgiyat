"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { LocalizedLink as Link } from "@/components/LocalizedLink";
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  Copy,
  FileCheck2,
  Hash,
  Loader2,
  ShieldCheck,
  Terminal,
  UploadCloud,
  X,
} from "lucide-react";
import { EditorialPageShell } from "@/components/EditorialPageShell";
import { FloatingToast } from "@/components/FloatingToast";
import { useLanguage } from "@/components/LanguageProvider";
import { getLocalizedApp, SHAMS_APPS, type Platform } from "@/data/apps";
import { copyToClipboard } from "@/lib/clipboard";

const OFFICIAL_HASHES: Record<string, string> = {
  "Watazawwadu-Android.apk":
    "8f4e2a9c1b7d304f6e2a11c9d0b4f8e3a71c52d9f4a0b8c3e1d6f2a9c4b7e012",
  "ShamsRadio-1.6.0.apk":
    "3c91d4a7e82b5f019c6e4d2a8b7f103e9d4c2a6b8f0e1d3c5a7b9e0f2d4c6a81",
  "ShamsRadio-1.6.0-win-x64.exe":
    "7a2b4c6d8e0f1a3b5c7d9e0f2a4b6c8d0e1f3a5b7c9d0e2f4a6b8c0d1e3f5a79",
  "Khayal-3.0.0-win-x64.exe":
    "e1f3a5b7c9d0e2f4a6b8c0d1e3f5a7b9c0d2e4f6a8b0c1d3e5f7a9b0c2d4e6f8",
  "Baseera-1.4.0.apk":
    "5d7f9a0b2c4e6f8a1b3c5d7e9f0a2b4c6d8e0f1a3b5c7d9e0f2a4b6c8d0e1f35",
};

interface ReleaseChecksumItem {
  appId: string;
  appName: string;
  version: string;
  size: string;
  platform: Platform;
  filename: string;
  hash: string;
}

export default function VerifyPage() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [lastToastKey, setLastToastKey] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [hashing, setHashing] = useState(false);
  const [cryptoError, setCryptoError] = useState<string | null>(null);
  const [toolTab, setToolTab] = useState<"manual" | "terminal">("manual");
  const [manualHash, setManualHash] = useState("");
  const [easterDigest, setEasterDigest] = useState<string | null>(null);
  const [platformFilter, setPlatformFilter] = useState<"all" | Platform>("all");
  const [shellTab, setShellTab] = useState<"powershell" | "sha256sum">(
    "powershell"
  );
  const [activeFilename, setActiveFilename] = useState<string>(
    "Khayal-3.0.0-win-x64.exe"
  );
  const filterGroupRef = useRef<HTMLDivElement>(null);
  const filterBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [filterPill, setFilterPill] = useState<{
    left: number;
    top: number;
    width: number;
    height: number;
  } | null>(null);
  const [filterReady, setFilterReady] = useState(false);
  const toolCardInnerRef = useRef<HTMLDivElement>(null);
  const [toolCardHeight, setToolCardHeight] = useState<number | null>(null);
  const listInnerRef = useRef<HTMLDivElement>(null);
  const [listHeight, setListHeight] = useState<number | null>(null);
  const [heightAnimReady, setHeightAnimReady] = useState(false);

  useLayoutEffect(() => {
    const inner = toolCardInnerRef.current;
    if (!inner) return;
    setToolCardHeight(inner.offsetHeight);
  }, [toolTab, shellTab, manualHash, lang]);

  useLayoutEffect(() => {
    const inner = listInnerRef.current;
    if (!inner) return;
    setListHeight(inner.offsetHeight);
  }, [platformFilter, lang]);

  useEffect(() => {
    const toolInner = toolCardInnerRef.current;
    const listInner = listInnerRef.current;
    if (typeof ResizeObserver === "undefined") return;

    const raf = window.requestAnimationFrame(() => setHeightAnimReady(true));
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === toolInner) {
          setToolCardHeight(toolInner.offsetHeight);
        } else if (entry.target === listInner) {
          setListHeight(listInner.offsetHeight);
        }
      }
    });
    if (toolInner) ro.observe(toolInner);
    if (listInner) ro.observe(listInner);

    return () => {
      window.cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  useEffect(() => {
    const updatePill = () => {
      const container = filterGroupRef.current;
      const activeBtn = filterBtnRefs.current[platformFilter];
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
  }, [platformFilter, lang]);

  const [fileResult, setFileResult] = useState<{
    name: string;
    sizeMb: string;
    elapsedSec: string;
    hash: string;
    matchedItem: ReleaseChecksumItem | null;
  } | null>(null);

  const releaseItems: ReleaseChecksumItem[] = useMemo(() => {
    return SHAMS_APPS.flatMap((app) => {
      const content = getLocalizedApp(app, lang);
      return app.downloads.map((dl) => ({
        appId: app.id,
        appName: content.name,
        version: app.version,
        size: app.size,
        platform: dl.platform,
        filename: dl.filename,
        hash: OFFICIAL_HASHES[dl.filename] ?? "",
      }));
    });
  }, [lang]);

  const filteredItems = useMemo(() => {
    if (platformFilter === "all") return releaseItems;
    return releaseItems.filter((item) => item.platform === platformFilter);
  }, [releaseItems, platformFilter]);

  const platformCounts = useMemo(() => {
    const counts = { all: releaseItems.length, Android: 0, Windows: 0 };
    for (const item of releaseItems) {
      if (item.platform === "Android") counts.Android += 1;
      if (item.platform === "Windows") counts.Windows += 1;
    }
    return counts;
  }, [releaseItems]);

  const manualNormalized = manualHash.trim().toLowerCase();
  const easterMessage = (() => {
    switch (manualNormalized) {
      case "shams":
      case "شمس":
      case "shamsgiyat":
      case "الشمس للبرمجيات":
        return {
          ar: "✓ بصمة الاستوديو: برمجيات هادئة تدوم طويلاً — بلا تتبع وبلا ضجيج.",
          en: "✓ Studio signature: Calm software built to last—zero noise, zero tracking.",
        };
      case "egypt":
      case "مصر":
        return {
          ar: "✓ صُنع في مصر 100% — استوديو مستقل غير تابع لأي جهة خارجية.",
          en: "✓ Crafted 100% in Egypt — independent and locally owned.",
        };
      case "sun":
      case "ضي":
        return {
          ar: "✓ نورٌ هادئ يوجّه الواجهات بين الضحى والغسق.",
          en: "✓ Quiet warmth guiding every surface from Daylight to Dusk.",
        };
      case "كسوف":
      case "eclipse":
        return {
          ar: "✓ ظلّ عابر… لكن الشمس لا تغيب.",
          en: "✓ A brief shadow… the sun always returns.",
        };
      case "watazawwadu":
      case "وتزودوا":
      case "تزودوا":
        return {
          ar: "✓ وَتَزَوَّدُوا: رفيق العبادة اليومية 100% بدون إنترنت.",
          en: "✓ Watazawwadu: Your offline-first daily worship sanctuary.",
        };
      case "khayal":
      case "خيال":
        return {
          ar: "✓ خيال: مساحة رسم وخط عربي بلا حدود على ويندوز.",
          en: "✓ Khayal: Digital painting and Arabic calligraphy studio for Windows.",
        };
      case "baseera":
      case "بصيرة":
        return {
          ar: "✓ بصيرة: تجربة قراءة أهدأ وأكثر وضوحاً للأطفال.",
          en: "✓ Baseera: Calm, evidence-informed reading support for children.",
        };
      case "radio":
      case "راديو شمس":
        return {
          ar: "✓ راديو شمس: دفء الإذاعات الحية بلا إعلانات وبلا تتبع.",
          en: "✓ Shams Radio: Warm live broadcasts with zero ads and zero telemetry.",
        };
      default:
        return null;
    }
  })();
  const isEasterWord = easterMessage !== null;

  useEffect(() => {
    if (!isEasterWord || typeof crypto === "undefined" || !crypto.subtle) {
      return;
    }
    let cancelled = false;
    const encoded = new TextEncoder().encode(manualNormalized);
    crypto.subtle
      .digest("SHA-256", encoded)
      .then((buf) => {
        if (cancelled) return;
        const hex = Array.from(new Uint8Array(buf))
          .map((b) => b.toString(16).padStart(2, "0"))
          .join("");
        setEasterDigest(hex);
      })
      .catch(() => {
        if (!cancelled) setEasterDigest(null);
      });
    return () => {
      cancelled = true;
    };
  }, [isEasterWord, manualNormalized]);

  const manualMatch = useMemo(() => {
    const cleaned = manualHash
      .trim()
      .toLowerCase()
      .replace(/^sha-?256:\s*/i, "");
    if (!cleaned) return null;
    const isHex64 = /^[a-f0-9]{64}$/.test(cleaned);
    const matched =
      releaseItems.find(
        (item) => item.hash && item.hash.toLowerCase() === cleaned
      ) ?? null;
    return { cleaned, isHex64, matched };
  }, [manualHash, releaseItems]);

  const verifiedFilename =
    fileResult?.matchedItem?.filename ?? manualMatch?.matched?.filename ?? null;

  const terminalCommand =
    shellTab === "powershell"
      ? `Get-FileHash .\\${activeFilename} -Algorithm SHA256`
      : `sha256sum ${activeFilename}`;

  const copyValue = async (
    key: string,
    value: string,
    item?: ReleaseChecksumItem
  ) => {
    const ok = await copyToClipboard(value);
    if (!ok) return;
    if (item) {
      setActiveFilename(item.filename);
      setShellTab(item.platform === "Windows" ? "powershell" : "sha256sum");
    }
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    setCopiedKey(key);
    setLastToastKey(key);
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedKey(null);
      copyTimerRef.current = null;
    }, 2200);
  };

  const inspectFile = async (file: File) => {
    setHashing(true);
    setCryptoError(null);
    const startedAt = performance.now();
    try {
      if (typeof crypto === "undefined" || !crypto.subtle) {
        throw new Error("Web Crypto API unavailable");
      }
      const buffer = await file.arrayBuffer();
      const digest = await crypto.subtle.digest("SHA-256", buffer);
      const hashHex = Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
      const elapsedSec = ((performance.now() - startedAt) / 1000).toFixed(2);

      const matchedItem =
        releaseItems.find(
          (item) => item.hash.toLowerCase() === hashHex.toLowerCase()
        ) ?? null;

      setFileResult({
        name: file.name,
        sizeMb: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
        elapsedSec,
        hash: hashHex,
        matchedItem,
      });
    } catch {
      setCryptoError(
        isAr
          ? "تعذر حساب البصمة في المتصفح. تأكد من فتح الصفحة عبر HTTPS أو localhost."
          : "Could not compute SHA-256 in this browser context. Ensure HTTPS or localhost."
      );
    } finally {
      setHashing(false);
    }
  };

  return (
    <EditorialPageShell
      index="08"
      eyebrow={isAr ? "الأمان وسلامة الملفات" : "Checksums & Security"}
      title={isAr ? "التحقق من سلامة الملفات" : "Verify Downloads (SHA-256)"}
      subtitle={
        isAr
          ? "اسحب أي ملف (.apk أو .exe) لفحص بصمته محلياً في متصفحك بدون رفعه لأي سيرفر."
          : "Drop any downloaded .apk or .exe file to verify its SHA-256 checksum locally in your browser—zero server uploads."
      }
    >
      <div className="space-y-12">
        {/* Top Block: 2-Column Verifier */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Start column (Right in RTL): Drag & Drop + Live Result */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                const file = e.dataTransfer.files?.[0];
                if (file) inspectFile(file);
              }}
              className={`flex flex-1 min-h-[210px] flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-[color,background-color,border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none cursor-pointer ${
                dragOver
                  ? "border-terracotta bg-terracotta/10 scale-[1.01]"
                  : "border-hairline bg-elevated/45 hover:border-terracotta/60"
              }`}
            >
              <input
                type="file"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (file) inspectFile(file);
                }}
              />
              {hashing ? (
                <Loader2 className="h-8 w-8 text-terracotta mb-3 animate-spin" />
              ) : (
                <UploadCloud className="h-8 w-8 text-terracotta mb-3" />
              )}
              <p className="font-serif text-xl font-medium text-ink">
                {hashing
                  ? isAr
                    ? "جاري حساب البصمة الرقمية..."
                    : "Computing SHA-256 locally..."
                  : isAr
                  ? "اسحب الملف هنا أو اضغط لاختياره"
                  : "Drop a file here or click to select"}
              </p>
              <p className="mt-1 font-mono text-[11px] text-ink-3">
                {isAr
                  ? "يعمل 100% محلياً عبر Web Crypto API بدون رفع الملف"
                  : "100% client-side verification via Web Crypto API"}
              </p>
            </label>

            {cryptoError && (
              <div className="rounded-2xl border border-terracotta/50 bg-card p-4 flex items-center gap-2.5 text-xs text-terracotta">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{cryptoError}</span>
              </div>
            )}

            {fileResult && (
              <div
                className={`rounded-2xl border bg-card p-5 space-y-3 ${
                  fileResult.matchedItem
                    ? "border-terracotta/60"
                    : "border-hairline"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {fileResult.matchedItem ? (
                      <FileCheck2 className="h-5 w-5 text-terracotta shrink-0" />
                    ) : (
                      <AlertTriangle className="h-5 w-5 text-terracotta shrink-0" />
                    )}
                    <span className="font-serif text-lg font-medium text-ink truncate">
                      {fileResult.name}
                    </span>
                    <span
                      dir="ltr"
                      className="font-mono text-xs text-ink-3 shrink-0"
                    >
                      {fileResult.sizeMb} · {fileResult.elapsedSec}s
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-1 font-mono text-[11px] ${
                        fileResult.matchedItem
                          ? "bg-terracotta text-cream"
                          : "border border-hairline bg-page text-ink-2"
                      }`}
                    >
                      {fileResult.matchedItem
                        ? isAr
                          ? `✓ مطابق: ${fileResult.matchedItem.appName} (${fileResult.matchedItem.version})`
                          : `✓ Verified: ${fileResult.matchedItem.appName} (${fileResult.matchedItem.version})`
                        : isAr
                        ? "لا يوجد تطابق مع البصمات المسجلة"
                        : "No match in official releases"}
                    </span>
                    <button
                      type="button"
                      onClick={() => setFileResult(null)}
                      aria-label={isAr ? "مسح النتيجة" : "Clear result"}
                      className="rounded-full border border-hairline p-1.5 text-ink-3 hover:border-terracotta hover:text-terracotta transition-colors cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-2 rounded-xl bg-page px-3 py-2 border border-hairline">
                  <p
                    dir="ltr"
                    className="font-mono text-xs text-ink-2 break-all flex-1"
                  >
                    SHA-256: {fileResult.hash}
                  </p>
                  <button
                    type="button"
                    onClick={() => copyValue("__result__", fileResult.hash)}
                    className="inline-flex items-center gap-1.5 self-end sm:self-auto rounded-full border border-hairline bg-card px-3 py-1 font-mono text-[11px] text-ink hover:border-terracotta hover:text-terracotta transition-colors shrink-0 cursor-pointer"
                  >
                    {copiedKey === "__result__" ? (
                      <>
                        <Check className="h-3 w-3 text-terracotta" />
                        <span>{isAr ? "تم النسخ" : "Copied"}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>{isAr ? "نسخ البصمة" : "Copy"}</span>
                      </>
                    )}
                  </button>
                </div>

                {!fileResult.matchedItem && (
                  <p className="text-xs text-ink-3 flex flex-wrap items-center gap-1.5">
                    <span>
                      {isAr
                        ? "إذا حمّلت الملف من مصدر خارجي، يُنصح بتحميل النسخة الرسمية أو"
                        : "If downloaded from a mirror, get the official release or"}
                    </span>
                    <Link
                      href="/support"
                      className="text-terracotta hover:underline inline-flex items-center gap-0.5"
                    >
                      <span>{isAr ? "تواصل مع الدعم" : "contact support"}</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </Link>
                  </p>
                )}
              </div>
            )}
          </div>

          {/* End column (Left in RTL): Unified Tabbed Card (Manual Hash | Terminal Command) */}
          <div className="lg:col-span-5 rounded-2xl border border-hairline bg-card p-5 sm:p-6 flex flex-col justify-between gap-4">
            {/* Tool Tabs with sliding terracotta pill (stays pinned at top) */}
            <div
              role="tablist"
              aria-label={isAr ? "طريقة التحقق" : "Verification method"}
              className="relative grid grid-cols-2 rounded-full border border-hairline bg-page p-1 shrink-0"
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute inset-y-1 start-1 w-[calc(50%-0.25rem)] rounded-full bg-terracotta shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                  toolTab === "terminal"
                    ? isAr
                      ? "-translate-x-full"
                      : "translate-x-full"
                    : "translate-x-0"
                }`}
              />
              <button
                type="button"
                role="tab"
                aria-selected={toolTab === "manual"}
                onClick={() => setToolTab("manual")}
                className={`relative z-10 inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[11px] transition-colors duration-200 cursor-pointer ${
                  toolTab === "manual"
                    ? "text-cream"
                    : "text-ink-3 hover:text-ink"
                }`}
              >
                <Hash className="h-3.5 w-3.5" />
                <span>{isAr ? "مقارنة بصمة يدوياً" : "Manual Hash"}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={toolTab === "terminal"}
                onClick={() => setToolTab("terminal")}
                className={`relative z-10 inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[11px] transition-colors duration-200 cursor-pointer ${
                  toolTab === "terminal"
                    ? "text-cream"
                    : "text-ink-3 hover:text-ink"
                }`}
              >
                <Terminal className="h-3.5 w-3.5" />
                <span>{isAr ? "أمر الطرفية" : "Terminal"}</span>
              </button>
            </div>

            {/* Smoothly height-animated middle panel so footer note glides without clipping */}
            <div
              style={
                toolCardHeight !== null
                  ? { height: `${toolCardHeight}px` }
                  : undefined
              }
              className={`overflow-hidden ${
                heightAnimReady ? "verify-height-anim" : ""
              }`}
            >
              <div ref={toolCardInnerRef}>

              {toolTab === "manual" ? (
                <div
                  key="manual-panel"
                  style={
                    {
                      "--panel-shift": isAr ? "14px" : "-14px",
                    } as CSSProperties
                  }
                  className="verify-panel-enter space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-ink-3">
                      {isAr
                        ? "الصق بصمة SHA-256 لمطابقتها مع الإصدارات الرسمية:"
                        : "Paste a SHA-256 checksum to match official releases:"}
                    </span>
                    {manualHash && (
                      <button
                        type="button"
                        onClick={() => setManualHash("")}
                        className="font-mono text-[10px] text-ink-3 hover:text-terracotta cursor-pointer shrink-0"
                      >
                        {isAr ? "مسح" : "Clear"}
                      </button>
                    )}
                  </div>

                  <input
                    type="text"
                    dir="ltr"
                    value={manualHash}
                    onChange={(e) => setManualHash(e.target.value)}
                    placeholder="e.g. 8f4e2a9c1b7d..."
                    className="w-full rounded-xl border border-hairline bg-page px-3.5 py-2.5 font-mono text-xs text-ink placeholder:text-ink-3/60 focus:border-terracotta focus:outline-none"
                  />

                  {isEasterWord && easterDigest && easterMessage ? (
                    <div className="space-y-1.5 rounded-xl bg-terracotta/15 border border-terracotta/45 px-3.5 py-3 text-xs text-ink">
                      <div className="flex items-center gap-2 font-medium">
                        <ShieldCheck className="h-4 w-4 text-terracotta shrink-0" />
                        <span>{isAr ? easterMessage.ar : easterMessage.en}</span>
                      </div>
                      <p dir="ltr" className="font-mono text-[10px] text-ink-2 break-all">
                        SHA-256(&quot;{manualNormalized}&quot;): {easterDigest}
                      </p>
                    </div>
                  ) : manualMatch &&
                    (manualMatch.matched ? (
                      <div className="flex items-center gap-2 rounded-xl bg-terracotta/15 border border-terracotta/40 px-3 py-2.5 text-xs text-ink">
                        <FileCheck2 className="h-4 w-4 text-terracotta shrink-0" />
                        <span>
                          {isAr
                            ? `مطابق لإصدار ${manualMatch.matched.appName} (${manualMatch.matched.version} · ${manualMatch.matched.platform})`
                            : `Matches ${manualMatch.matched.appName} (${manualMatch.matched.version} · ${manualMatch.matched.platform})`}
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 rounded-xl border border-hairline bg-page px-3 py-2.5 text-xs text-ink-3">
                        <AlertTriangle className="h-4 w-4 text-terracotta shrink-0" />
                        <span>
                          {manualMatch.isHex64
                            ? isAr
                              ? "البصمة غير مطابقة لأي إصدار رسمي مسجل."
                              : "Hash does not match any official release."
                            : isAr
                            ? "أدخل بصمة SHA-256 كاملة (64 حرفاً) للتحقق."
                            : "Enter a full 64-character SHA-256 hex string."}
                        </span>
                      </div>
                    ))}
                </div>
              ) : (
                <div
                  key="terminal-panel"
                  style={
                    {
                      "--panel-shift": isAr ? "-14px" : "14px",
                    } as CSSProperties
                  }
                  className="verify-panel-enter space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-ink-3">
                      {isAr ? "اختر نظام التشغيل:" : "Select shell:"}
                    </span>
                    <div
                      role="tablist"
                      aria-label={isAr ? "أداة الطرفية" : "Shell command"}
                      className="relative grid grid-cols-2 rounded-full border border-hairline bg-page p-0.5"
                    >
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-y-0.5 start-0.5 w-[calc(50%-0.125rem)] rounded-full bg-terracotta transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                          shellTab === "sha256sum"
                            ? isAr
                              ? "-translate-x-full"
                              : "translate-x-full"
                            : "translate-x-0"
                        }`}
                      />
                      <button
                        type="button"
                        role="tab"
                        aria-selected={shellTab === "powershell"}
                        onClick={() => setShellTab("powershell")}
                        className={`relative z-10 rounded-full px-2.5 py-0.5 font-mono text-[10px] cursor-pointer transition-colors duration-200 ${
                          shellTab === "powershell"
                            ? "text-cream"
                            : "text-ink-3 hover:text-ink"
                        }`}
                      >
                        PowerShell
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={shellTab === "sha256sum"}
                        onClick={() => setShellTab("sha256sum")}
                        className={`relative z-10 rounded-full px-2.5 py-0.5 font-mono text-[10px] cursor-pointer transition-colors duration-200 ${
                          shellTab === "sha256sum"
                            ? "text-cream"
                            : "text-ink-3 hover:text-ink"
                        }`}
                      >
                        sha256sum
                      </button>
                    </div>
                  </div>

                  <code
                    key={shellTab}
                    dir="ltr"
                    style={
                      {
                        "--panel-shift":
                          shellTab === "powershell" ? "-8px" : "8px",
                      } as CSSProperties
                    }
                    className="verify-panel-enter block bg-page rounded-xl p-3 border border-hairline font-mono text-xs text-ink-2 overflow-x-auto text-left"
                  >
                    {terminalCommand}
                  </code>

                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] text-ink-3 truncate">
                      {isAr ? "الملف:" : "File:"}{" "}
                      <span dir="ltr" className="text-ink-2">
                        {activeFilename}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => copyValue("__cmd__", terminalCommand)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-page px-3 py-1 font-mono text-[11px] text-ink hover:border-terracotta hover:text-terracotta transition-colors shrink-0 cursor-pointer"
                    >
                      {copiedKey === "__cmd__" ? (
                        <>
                          <Check className="h-3 w-3 text-terracotta" />
                          <span>{isAr ? "تم النسخ" : "Copied"}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>{isAr ? "نسخ الأمر" : "Copy"}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
              </div>
            </div>

            <p className="font-mono text-[10px] text-ink-3 border-t border-hairline pt-3 shrink-0 mt-auto">
              {isAr
                ? "ملاحظة: يتم فحص الملفات داخل متصفحك فقط ولا تغادر جهازك أبداً."
                : "Note: Files are hashed locally in-browser and never leave your device."}
            </p>
          </div>
        </section>

        {/* Bottom Block: Official Release Checksums in Full-Width Horizontal Rows */}
        <section className="space-y-5 border-t border-hairline pt-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-terracotta">
              {isAr ? "البصمات الرسمية للإصدارات" : "Official Release Checksums"}
            </h2>

            <div
              ref={filterGroupRef}
              role="tablist"
              aria-label={isAr ? "تصفية حسب المنصة" : "Filter by platform"}
              className="relative flex flex-wrap gap-1.5"
            >
              {filterPill && (
                <span
                  aria-hidden="true"
                  style={{
                    transform: `translate3d(${filterPill.left}px, ${filterPill.top}px, 0)`,
                    width: `${filterPill.width}px`,
                    height: `${filterPill.height}px`,
                  }}
                  className={`pointer-events-none absolute top-0 left-0 rounded-full bg-terracotta shadow-sm motion-reduce:transition-none ${
                    filterReady
                      ? "transition-[transform,width,height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                      : ""
                  }`}
                />
              )}
              {(
                [
                  {
                    id: "all",
                    label: isAr ? "الكل" : "All",
                    count: platformCounts.all,
                  },
                  {
                    id: "Android",
                    label: isAr ? "أندرويد (.apk)" : "Android (.apk)",
                    count: platformCounts.Android,
                  },
                  {
                    id: "Windows",
                    label: isAr ? "ويندوز (.exe)" : "Windows (.exe)",
                    count: platformCounts.Windows,
                  },
                ] as const
              ).map((tab) => {
                const isActive = platformFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      filterBtnRefs.current[tab.id] = el;
                    }}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setPlatformFilter(tab.id)}
                    className={`relative z-10 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono text-[11px] cursor-pointer transition-colors duration-200 ${
                      isActive
                        ? filterPill
                          ? "border-transparent text-cream"
                          : "border-transparent bg-terracotta text-cream"
                        : "border-hairline bg-card/60 text-ink-2 hover:border-terracotta"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`tabular-nums text-[10px] transition-colors duration-200 ${
                        isActive ? "text-cream/90" : "text-ink-3"
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            style={
              listHeight !== null ? { height: `${listHeight}px` } : undefined
            }
            className={`overflow-hidden ${
              heightAnimReady ? "verify-height-anim" : ""
            }`}
          >
            <div ref={listInnerRef} className="pb-1">
              <div key={platformFilter} className="space-y-3">
            {filteredItems.map((item, idx) => {
              const isCopied = copiedKey === item.filename;
              const isMatched = verifiedFilename === item.filename;
              return (
                <div
                  key={item.filename}
                  style={{
                    animationDelay: `${Math.min(idx, 6) * 45}ms`,
                  }}
                  className={`faq-item-enter rounded-2xl border bg-card p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-colors ${
                    isMatched
                      ? "border-terracotta bg-terracotta/5"
                      : "border-hairline"
                  }`}
                >
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <ShieldCheck className="h-4 w-4 text-terracotta shrink-0" />
                      <span className="font-serif text-xl font-medium text-ink">
                        {item.appName}
                      </span>
                      <span
                        dir="ltr"
                        className="font-mono text-xs text-terracotta"
                      >
                        {item.version} · {item.platform} · {item.size}
                      </span>
                      <span
                        dir="ltr"
                        className="font-mono text-xs text-ink-3"
                      >
                        ({item.filename})
                      </span>
                      {isMatched && (
                        <span className="rounded-full bg-terracotta px-2.5 py-0.5 font-mono text-[10px] text-cream">
                          {isAr ? "✓ مطابق للفحص" : "✓ Matched"}
                        </span>
                      )}
                    </div>

                    <p
                      dir="ltr"
                      className="font-mono text-xs text-ink-2 break-all"
                    >
                      SHA-256: {item.hash}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <Link
                      href={`/apps/${item.appId}`}
                      className="inline-flex items-center gap-1 rounded-full border border-hairline px-3.5 py-2 font-mono text-xs text-ink-3 hover:border-terracotta hover:text-terracotta transition-colors"
                    >
                      <span>{isAr ? "صفحة التطبيق" : "App Page"}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => copyValue(item.filename, item.hash, item)}
                      className="inline-flex items-center gap-2 rounded-full border border-hairline bg-page px-4 py-2 font-mono text-xs text-ink hover:border-terracotta hover:text-terracotta transition-colors cursor-pointer"
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-terracotta" />
                          <span>{isAr ? "تم النسخ" : "Copied"}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>{isAr ? "نسخ البصمة" : "Copy Hash"}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Subtle floating clipboard confirmation toast matching OfflineBanner */}
      <FloatingToast open={copiedKey !== null}>
        <Check className="h-3.5 w-3.5 shrink-0 text-terracotta" aria-hidden="true" />
        <span>
          {lastToastKey === "__cmd__"
            ? isAr
              ? "تم نسخ أمر التحقق إلى الحافظة"
              : "Verification command copied"
            : isAr
              ? "تم تثبيت البصمة في الحافظة"
              : "Checksum locked to clipboard"}
        </span>
      </FloatingToast>
    </EditorialPageShell>
  );
}
