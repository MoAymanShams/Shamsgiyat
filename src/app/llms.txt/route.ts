import { SITE_URL } from "@/lib/site";

export function GET() {
  const body = [
    "# Shamsgiyat (الشمس للبرمجيات)",
    "",
    "> A 100% Egyptian, independently owned software studio crafting precision desktop, web, and mobile applications with architectural clarity, offline-first privacy, zero telemetry, and bilingual Arabic/English support.",
    "",
    "## Applications",
    `- [Watazawwadu (تزوّدوا)](${SITE_URL}/en/apps/watazawwadu): Daily offline-first worship companion for Android featuring Uthmani Hafs Mushaf, personal & 30-Juz group Khatmahs, Adhkar, Tasbih, prayer times, and Qibla compass.`,
    `- [Shams Radio (راديو الشمس)](${SITE_URL}/en/apps/shams-radio): Live global and Arabic radio streaming receiver for Android and Windows with low-latency playback and zero telemetry.`,
    `- [Khayal (خيال)](${SITE_URL}/en/apps/khayal): Professional digital painting, illustration, and Arabic calligraphy studio for Windows with layers, mandala symmetry, and artistic brushes.`,
    `- [Baseera (بصيرة)](${SITE_URL}/en/apps/baseera): Evidence-informed dyslexia support and reading therapy app for children on Android.`,
    "",
    "## Studio Pages",
    `- [Home (EN)](${SITE_URL}/en) · [الرئيسية (AR)](${SITE_URL}/ar)`,
    `- [Studio Notes](${SITE_URL}/en/notes)`,
    `- [Release Changelog](${SITE_URL}/en/changelog)`,
    `- [SHA-256 Verification](${SITE_URL}/en/verify)`,
    `- [Security Policy](${SITE_URL}/en/security)`,
    `- [Contribute](${SITE_URL}/en/contribute)`,
    `- [Support & FAQs](${SITE_URL}/en/support)`,
    `- [About](${SITE_URL}/en/about)`,
    `- [Press Kit](${SITE_URL}/en/press)`,
    `- [Credits & Colophon](${SITE_URL}/en/credits)`,
    `- [RSS Feed](${SITE_URL}/feed.xml)`,
    "",
  ].join("\n");

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}
