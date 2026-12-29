"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Globe,
  Loader2,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

interface HealthStats {
  totalPackages: number;
  hashedPackages: number;
  placeholderUrls: number;
  publishedNotes: number;
  draftNotes: number;
  externalUrls: string[];
}

interface BatchCheckSummary {
  total: number;
  ok: number;
  htmlPages: number;
  broken: number;
}

const SHA256_RE = /^[a-fA-F0-9]{64}$/;

export function StudioHealthStrip({ refreshKey }: { refreshKey: number }) {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const [stats, setStats] = useState<HealthStats | null>(null);
  const [checkingAll, setCheckingAll] = useState(false);
  const [batchSummary, setBatchSummary] = useState<BatchCheckSummary | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/studio/apps").then((r) => r.json()),
      fetch("/api/studio/notes").then((r) => r.json()),
    ])
      .then(([appsData, notesData]) => {
        if (!active) return;
        let totalPackages = 0;
        let hashedPackages = 0;
        let placeholderUrls = 0;
        const externalUrls: string[] = [];

        for (const app of appsData.apps ?? []) {
          for (const dl of app.downloads ?? []) {
            totalPackages += 1;
            if (typeof dl.sha256 === "string" && SHA256_RE.test(dl.sha256.trim())) {
              hashedPackages += 1;
            }
            const rawUrl = typeof dl.url === "string" ? dl.url.trim() : "";
            if (rawUrl.startsWith("#")) {
              placeholderUrls += 1;
            } else if (/^https?:\/\//i.test(rawUrl)) {
              externalUrls.push(rawUrl);
            }
          }
        }

        let publishedNotes = 0;
        let draftNotes = 0;
        for (const note of notesData.notes ?? []) {
          if (note.draft) draftNotes += 1;
          else publishedNotes += 1;
        }

        setStats({
          totalPackages,
          hashedPackages,
          placeholderUrls,
          publishedNotes,
          draftNotes,
          externalUrls,
        });
      })
      .catch(() => {
        // Keep strip silent if API fails
      });

    return () => {
      active = false;
    };
  }, [refreshKey]);

  if (!stats) return null;

  const allHashed =
    stats.totalPackages > 0 && stats.hashedPackages === stats.totalPackages;

  const handleCheckAll = async () => {
    if (stats.externalUrls.length === 0 || checkingAll) return;
    setCheckingAll(true);
    setBatchSummary(null);
    let ok = 0;
    let htmlPages = 0;
    let broken = 0;

    for (const url of stats.externalUrls) {
      try {
        const res = await fetch("/api/studio/check-url", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url }),
        });
        const data = await res.json();
        if (res.ok && data.ok) {
          ok += 1;
          if (data.isHtmlPage) htmlPages += 1;
        } else {
          broken += 1;
        }
      } catch {
        broken += 1;
      }
    }

    setBatchSummary({ total: stats.externalUrls.length, ok, htmlPages, broken });
    setCheckingAll(false);
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-hairline bg-card/80 px-4 py-2.5 text-xs">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-ink-2">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck
            className={`h-3.5 w-3.5 shrink-0 ${
              allHashed ? "text-emerald-600" : "text-terracotta"
            }`}
            aria-hidden="true"
          />
          <span dir="ltr" className="font-mono font-semibold text-ink tabular-nums">
            {stats.hashedPackages}/{stats.totalPackages}
          </span>
          <span>{isAr ? "بصمة SHA-256" : "hashes"}</span>
        </span>

        <span className="text-hairline" aria-hidden="true">·</span>

        <span>
          <span dir="ltr" className="font-mono font-semibold text-ink tabular-nums">
            {stats.publishedNotes}
          </span>{" "}
          {isAr ? "مقال منشور" : "published"}
          {stats.draftNotes > 0 && (
            <span className="text-ink-3">
              {" "}
              ({stats.draftNotes} {isAr ? "مسودة" : "draft"})
            </span>
          )}
        </span>

        {stats.placeholderUrls > 0 && (
          <>
            <span className="text-hairline" aria-hidden="true">·</span>
            <span className="text-terracotta font-medium">
              {stats.placeholderUrls} {isAr ? "روابط مؤقتة (#)" : "placeholder (#)"}
            </span>
          </>
        )}

        {batchSummary && (
          <>
            <span className="text-hairline" aria-hidden="true">·</span>
            <span
              className={`inline-flex items-center gap-1 font-medium ${
                batchSummary.broken === 0 ? "text-emerald-600" : "text-[#B83227]"
              }`}
            >
              {batchSummary.broken === 0 ? (
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>
                {isAr
                  ? `${batchSummary.ok}/${batchSummary.total} رابط متاح`
                  : `${batchSummary.ok}/${batchSummary.total} reachable`}
                {batchSummary.htmlPages > 0
                  ? isAr
                    ? ` (${batchSummary.htmlPages} وسيطة)`
                    : ` (${batchSummary.htmlPages} HTML)`
                  : ""}
              </span>
            </span>
          </>
        )}
      </div>

      {stats.externalUrls.length > 0 && (
        <button
          type="button"
          disabled={checkingAll}
          onClick={() => void handleCheckAll()}
          className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-page px-3 py-1 font-mono text-[10px] font-medium text-ink-2 hover:text-terracotta hover:border-terracotta/40 disabled:opacity-50 transition-colors cursor-pointer"
        >
          {checkingAll ? (
            <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
          ) : (
            <Globe className="h-3 w-3 text-terracotta" aria-hidden="true" />
          )}
          <span>
            {checkingAll
              ? isAr
                ? "جاري الفحص…"
                : "Checking…"
              : isAr
              ? "فحص الروابط"
              : "Check URLs"}
          </span>
        </button>
      )}
    </div>
  );
}
