"use client";

import { useState } from "react";
import { Check, Copy, EyeOff, HardDrive, ShieldCheck } from "lucide-react";
import { EditorialPageShell } from "@/components/EditorialPageShell";
import { useLanguage } from "@/components/LanguageProvider";
import { getLocalizedApp, SHAMS_APPS } from "@/data/apps";
import { copyToClipboard } from "@/lib/clipboard";
import { SITE_EMAIL } from "@/lib/site";

export default function PrivacyPage() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const [selectedApp, setSelectedApp] = useState<string>("all");
  const [copiedUrl, setCopiedUrl] = useState(false);

  const badges = isAr
    ? [
        { icon: EyeOff, label: "0% إعلانات", sub: "لا توجد أي شبكات إعلانية" },
        { icon: ShieldCheck, label: "0% تتبع", sub: "لا نجمع بيانات استخدام" },
        { icon: HardDrive, label: "100% محلي", sub: "بياناتك تبقى على جهازك" },
      ]
    : [
        { icon: EyeOff, label: "0% Ads", sub: "Zero ad networks or SDKs" },
        { icon: ShieldCheck, label: "0% Trackers", sub: "No hidden analytics" },
        { icon: HardDrive, label: "100% Local", sub: "Data stays on your device" },
      ];

  const sections = isAr
    ? [
        {
          num: "01",
          title: "البيانات التي نجمعها (سياسة عدم التتبع)",
          body: "تصمم تطبيقات الشمس للبرمجيات للعمل محلياً على جهازك. لا نجمع بيانات شخصية، لا نبيع معلوماتك، ولا نستخدم مكتبات إعلانات أو تتبع خفي في تطبيقاتنا.",
        },
        {
          num: "02",
          title: "التخزين المحلي والنسخ الاحتياطي",
          body: "جميع ملفاتك، تقدم القراءة في (بصيرة)، المفضلة في (راديو شمس)، الأذكار في (وتزودوا)، ولوحات الرسم في (خيال) تُحفظ محلياً على جهازك فقط.",
        },
        {
          num: "03",
          title: "الأذونات المطلوبة على Android و Windows",
          body: "يُطلب الإذن فقط عند الحاجة الوظيفية المباشرة (مثل: الموقع الجغرافي التقريبي لاتجاه القبلة ومواقيت الصلاة في وتزودوا، أو التخزين لحفظ لوحات الرسم في خيال) ولا يُرسل أي منها لخوادم خارجية.",
        },
        {
          num: "04",
          title: "التواصل وحقوقك",
          body: `لأي استفسار حول الخصوصية أو لمراجعة سياسة أي تطبيق قبل نشره، يمكنك التواصل معنا مباشرة عبر ${SITE_EMAIL}.`,
        },
      ]
    : [
        {
          num: "01",
          title: "Data Collection & Zero-Telemetry Policy",
          body: "Shamsgiyat applications are built local-first. We do not sell personal data, embed third-party ad SDKs, or run hidden analytics trackers across our Android or Windows software.",
        },
        {
          num: "02",
          title: "On-Device Storage",
          body: "Your reading progress in Baseera, saved stations in Shams Radio, Adhkar counters in Watazawwadu, and artwork layers in Khayal remain strictly on your device.",
        },
        {
          num: "03",
          title: "Platform Permissions (Android & Windows)",
          body: "Permissions are requested solely for core functionality—such as approximate location for Qibla & prayer times in Watazawwadu, or file access to save illustrations in Khayal—and never leave your device.",
        },
        {
          num: "04",
          title: "Contact & Compliance",
          body: `For privacy inquiries or Google Play / store compliance questions, reach us directly at ${SITE_EMAIL}.`,
        },
      ];

  const appPermissions = isAr
    ? [
        "موقع تقريبي لحساب القبلة ومواقيت الصلاة، وصوتيات للعمل بدون إنترنت.",
        "اتصال الشبكة لبث المحطات الإذاعية وتشغيل الصوت في الخلفية.",
        "قراءة وكتابة الملفات المحلية لحفظ لوحات الرسم وتصديرها.",
        "تخزين محلي لحفظ مستوى تقدم الطفل بدون أي اتصال بالإنترنت.",
      ]
    : [
        "Approximate location for Qibla & prayer times; local audio caching.",
        "Network access for live radio streams and background audio playback.",
        "Local file system access for saving and exporting layered artwork.",
        "100% on-device storage for child reading progress with no internet required.",
      ];

  const copyStoreUrl = async () => {
    const suffix = selectedApp === "all" ? "" : `?app=${selectedApp}`;
    const url = `${window.location.origin}/privacy${suffix}`;
    const ok = await copyToClipboard(url);
    if (!ok) return;
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 1800);
  };

  return (
    <EditorialPageShell
      index="04"
      eyebrow={isAr ? "الخصوصية والشفافية" : "Privacy & Compliance"}
      title={isAr ? "سياسة الخصوصية" : "Privacy Policy"}
      subtitle={
        isAr
          ? "التزام واضح بحماية بياناتك عبر جميع تطبيقات الشمس للبرمجيات على Android و Windows."
          : "Clear, human-readable privacy commitments across all Shamsgiyat Android and Windows applications."
      }
    >
      <div className="space-y-8">
        {/* Visual Trust Highlights */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {badges.map((b) => {
            const Icon = b.icon;
            return (
              <div
                key={b.label}
                className="rounded-2xl border border-hairline bg-elevated/50 p-5 flex items-center gap-4"
              >
                <div className="h-10 w-10 rounded-full bg-terracotta/15 text-terracotta flex items-center justify-center shrink-0">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-serif text-xl font-medium text-ink">
                    {b.label}
                  </div>
                  <div className="text-xs text-ink-3">{b.sub}</div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sections.map((sec) => (
            <section
              key={sec.num}
              className="rounded-2xl border border-hairline bg-card p-6 sm:p-7"
            >
              <span className="font-mono text-xs font-bold text-terracotta">
                {sec.num}
              </span>
              <h2 className="mt-2 font-serif text-2xl font-medium text-ink">
                {sec.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-3">
                {sec.body}
              </p>
            </section>
          ))}
        </div>

        {/* Per-App Permissions Summary for Google Play / Windows */}
        <section className="rounded-2xl border border-hairline bg-elevated/45 p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-terracotta">
              {isAr
                ? "أذونات كل تطبيق (Google Play و Windows)"
                : "Per-Application Permission Summary"}
            </h2>
            <button
              type="button"
              onClick={copyStoreUrl}
              className="inline-flex items-center gap-2 rounded-full border border-hairline bg-page px-3.5 py-1.5 font-mono text-[11px] text-ink hover:border-terracotta hover:text-terracotta transition-colors cursor-pointer"
            >
              {copiedUrl ? (
                <>
                  <Check className="h-3.5 w-3.5 text-terracotta" />
                  <span>{isAr ? "تم نسخ الرابط" : "URL Copied"}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>
                    {isAr ? "نسخ رابط السياسة للمتجر" : "Copy Store Privacy URL"}
                  </span>
                </>
              )}
            </button>
          </div>

          {/* App Filter */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedApp("all")}
              className={`rounded-full px-3.5 py-1 font-mono text-[11px] cursor-pointer transition-colors ${
                selectedApp === "all"
                  ? "bg-terracotta text-cream"
                  : "border border-hairline bg-page text-ink-2 hover:border-terracotta"
              }`}
            >
              {isAr ? "الكل" : "All"}
            </button>
            {SHAMS_APPS.map((app) => (
              <button
                key={app.id}
                type="button"
                onClick={() => setSelectedApp(app.id)}
                className={`rounded-full px-3.5 py-1 font-mono text-[11px] cursor-pointer transition-colors ${
                  selectedApp === app.id
                    ? "bg-terracotta text-cream"
                    : "border border-hairline bg-page text-ink-2 hover:border-terracotta"
                }`}
              >
                {getLocalizedApp(app, lang).name}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {SHAMS_APPS.map((app, i) => {
              if (selectedApp !== "all" && selectedApp !== app.id) return null;
              const content = getLocalizedApp(app, lang);
              return (
                <div
                  key={app.id}
                  className="rounded-xl border border-hairline bg-page p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-serif text-xl font-medium text-ink">
                      {content.name}
                    </span>
                    <span className="font-mono text-[10px] uppercase text-terracotta">
                      {app.platforms.join(" · ")}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-ink-3">
                    {appPermissions[i]}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </EditorialPageShell>
  );
}
