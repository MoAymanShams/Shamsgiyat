import type { StudioLang } from "@/data/i18n";

export type Platform = "Android" | "Windows" | "macOS" | "Linux" | "Web" | "CLI";

export type AppCategory = "Faith" | "Media" | "Creative" | "Education";

export type MotifVariant =
  | "horizon-stripes"
  | "concentric-arcs"
  | "pyramid-mirror"
  | "crescent-dune";

export type AppFontChoice =
  | "serif"
  | "sans"
  | "grotesk"
  | "display-bold"
  | "mono"
  | "thmanyah-display"
  | "thmanyah-sans"
  | "thmanyah-text";

export type AppLayoutVariant =
  | "editorial-split"
  | "immersive-hero"
  | "bento-instrument"
  | "minimal-spec";

export type AppSceneVariant =
  | "sunset-horizon"
  | "wireframe-prism"
  | "particle-field"
  | "gradient-mesh";

export type AppMotionPreset = "calm-editorial" | "snappy-tech" | "kinetic-3d";

export type AppSectionId =
  | "hero"
  | "showcase-gallery"
  | "interactive-demo"
  | "feature-bento"
  | "benchmarks"
  | "downloads"
  | "changelog";

export interface AppPalette {
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  accent: string;
  border: string;
  isDark: boolean;
}

export interface AppIdentityConfig {
  palette: AppPalette;
  daylightPalette?: AppPalette;
  duskPalette?: AppPalette;
  typography: {
    displayFont: AppFontChoice;
    bodyFont: AppFontChoice;
  };
  layout: AppLayoutVariant;
  scene: AppSceneVariant;
  motion: AppMotionPreset;
  sections: AppSectionId[];
}

export interface AppBenchmark {
  label: string;
  value: string;
  unit?: string;
}

export interface LocalizedAppContent {
  name: string;
  tagline: string;
  description: string;
  categoryLabel: string;
  highlights: string[];
  requirements: string;
  benchmarks?: AppBenchmark[];
  downloadLabels?: Record<string, string>;
  platformLabels?: Record<string, string>;
  changelog: {
    version: string;
    date: string;
    notes: string;
  }[];
}

export interface AppRelease {
  id: string;
  index: string;
  name: string;
  tagline: string;
  description: string;
  category: AppCategory;
  version: string;
  releaseDate: string;
  size: string;
  platforms: Platform[];
  motif: MotifVariant;
  accentColor: string;
  identity: AppIdentityConfig;
  benchmarks?: { label: string; value: string; unit?: string }[];
  highlights: string[];
  requirements: string;
  downloads: {
    platform: Platform;
    label: string;
    filename: string;
    url: string;
  }[];
  changelog: {
    version: string;
    date: string;
    notes: string;
  }[];
  ar: LocalizedAppContent;
}

export function getLocalizedApp(
  app: AppRelease,
  lang: StudioLang
): LocalizedAppContent {
  if (lang === "ar") {
    return app.ar;
  }
  return {
    name: app.name,
    tagline: app.tagline,
    description: app.description,
    categoryLabel: app.category,
    highlights: app.highlights,
    requirements: app.requirements,
    benchmarks: app.benchmarks,
    changelog: app.changelog,
  };
}

export const CATEGORY_LABELS: Record<"All" | AppCategory, { en: string; ar: string }> = {
  All: { en: "All", ar: "الكل" },
  Faith: { en: "Faith", ar: "ديني" },
  Media: { en: "Media", ar: "صوتيات وإذاعة" },
  Creative: { en: "Creative", ar: "إبداع وتصميم" },
  Education: { en: "Education", ar: "تعليم وصحة" },
};

/**
 * Real Shamsgiyat Applications Catalog.
 * English fields are shown in EN mode; `ar` fields are shown in AR mode.
 */
export const SHAMS_APPS: AppRelease[] = [
  {
    id: "watazawwadu",
    index: "01",
    name: "Watazawwadu",
    tagline: "Your daily companion for worship: Uthmani Quran, Adhkar, Khatmahs & Prayer.",
    description:
      "A calm, offline-first Islamic sanctuary featuring the complete Uthmani Hafs Mushaf, personal & 30-Juz group Khatmahs, written and audio Adhkar with a tactile pearl Tasbih, multi-muezzin Adhan alerts, smart auto-silence, Hijri/Gregorian/Coptic calendar, and Qibla compass.",
    category: "Faith",
    version: "v2.1.0",
    releaseDate: "Dec 2026",
    size: "110 MB",
    platforms: ["Android"],
    motif: "crescent-dune",
    accentColor: "#E6C67E",
    identity: {
      palette: {
        bg: "#211723",
        surface: "#2F2131",
        ink: "#F6EFE2",
        muted: "#C4B3C7",
        accent: "#E6C67E",
        border: "rgba(230, 198, 126, 0.24)",
        isDark: true,
      },
      daylightPalette: {
        bg: "#F7F1F8",
        surface: "#EDE1EF",
        ink: "#241428",
        muted: "#674B6E",
        accent: "#6E3577",
        border: "rgba(110, 53, 119, 0.22)",
        isDark: false,
      },
      typography: {
        displayFont: "thmanyah-display",
        bodyFont: "thmanyah-sans",
      },
      layout: "editorial-split",
      scene: "particle-field",
      motion: "calm-editorial",
      sections: [
        "hero",
        "interactive-demo",
        "showcase-gallery",
        "feature-bento",
        "benchmarks",
        "downloads",
        "changelog",
      ],
    },
    benchmarks: [
      { label: "Offline Ready", value: "100%", unit: "Quran & Adhkar" },
      { label: "Group Khatmah", value: "30 Juz", unit: "Live Sync" },
      { label: "Ad-Free", value: "Zero", unit: "Trackers" },
    ],
    highlights: [
      "Complete Uthmani Hafs Mushaf with warm parchment reading mode & Surah index",
      "Personal daily Wird & 30-Juz Group Khatmah management with participant tracking",
      "Written & offline audio Adhkar, Ruqyah, and a tactile pearl Tasbih counter",
      "Prayer times with Minshawi & Nasr El-Din Tobar Adhan, Suhoor alerts & smart auto-silence",
      "Hijri, Gregorian & Coptic calendar card alongside an interactive Qibla compass",
    ],
    requirements: "Android 8.0+ · ARM64 / ARMv7",
    downloads: [
      {
        platform: "Android",
        label: "Android APK (.apk)",
        filename: "Watazawwadu-Android.apk",
        url: "https://www.mediafire.com/file/k25ufeehhvrndnj/Watazawwadu-Android.apk/file",
      },
    ],
    changelog: [
      {
        version: "v2.1.0",
        date: "Dec 2026",
        notes: "Added offline Surah caching, warm parchment reading theme, and Qibla calibration.",
      },
      {
        version: "v2.0.0",
        date: "Oct 2026",
        notes: "Complete editorial redesign with unified Adhkar & Tasbeeh companion.",
      },
    ],
    ar: {
      name: "وَتَزَوَّدُوا",
      tagline: "رفيقك اليومي للعبادة: القرآن الكريم، الأذكار، الختمات، ومواقيت الصلاة.",
      description:
        "تطبيق هادئ يعمل بدون إنترنت للذكر والدعاء وقراءة القرآن ومتابعة الورد اليومي. يضم مصحفاً بالرسم العثماني برواية حفص عن عاصم، وخططاً للختمة الشخصية والجماعية، وأذكاراً مكتوبة ومسموعة مع مسبحة اللؤلؤ، ومواقيت الصلاة بأصوات كبار المؤذنين والوضع الصامت الذكي وبوصلة القبلة.",
      categoryLabel: "ديني",
      highlights: [
        "مصحف كامل بالرسم العثماني برواية حفص مع فهرس السور ووضع القراءة الورقي الدافئ",
        "ختمة شخصية يومية وختمات جماعية (30 جزءاً) مع توزيع ومتابعة المشاركين",
        "أذكار الصباح والمساء والرقية الشرعية مكتوبة ومسموعة مع مسبحة لؤلؤ تفاعلية",
        "أذان بأصوات المنشاوي ونصر الدين طوبار، وتنبيه السحور وصيام الاثنين والخميس",
        "صامت تلقائي عند قلب الهاتف أو بعد الأذان، مع تقويم هجري وميلادي وقبطي وبوصلة القبلة",
      ],
      requirements: "أندرويد 8.0 فأحدث · ARM64 / ARMv7",
      benchmarks: [
        { label: "عمل بدون إنترنت", value: "100%", unit: "مصحف وأذكار" },
        { label: "الختمة الجماعية", value: "30 جزءاً", unit: "متابعة فورية" },
        { label: "بدون إعلانات", value: "صفر", unit: "تتبع أو إزعاج" },
      ],
      downloadLabels: {
        Android: "حزمة أندرويد (APK)",
      },
      platformLabels: {
        Android: "أندرويد",
      },
      changelog: [
        {
          version: "v2.1.0",
          date: "ديسمبر 2026",
          notes: "إضافة حفظ السور أوفلاين، ثيم القراءة الورقي الدافئ، ومعايرة القبلة.",
        },
        {
          version: "v2.0.0",
          date: "أكتوبر 2026",
          notes: "إعادة تصميم شاملة تجمع الأذكار والمصحف والمسبحة في تجربة واحدة.",
        },
      ],
    },
  },
  {
    id: "shams-radio",
    index: "02",
    name: "Shams Radio",
    tagline: "Live global & Arabic radio streaming for Android and Windows.",
    description:
      "A warm, tactile radio receiver crafted for uninterrupted listening. Tune into curated cultural stations, Quran broadcasts, news, and ambient streams with instant buffering and desktop mini-player support.",
    category: "Media",
    version: "v1.6.0",
    releaseDate: "Dec 2026",
    size: "24 MB",
    platforms: ["Android", "Windows"],
    motif: "horizon-stripes",
    accentColor: "#FF5A1F",
    identity: {
      palette: {
        bg: "#090B0F",
        surface: "#12161E",
        ink: "#F4F1EA",
        muted: "#9BA6B8",
        accent: "#FF5A1F",
        border: "rgba(255, 90, 31, 0.3)",
        isDark: true,
      },
      daylightPalette: {
        bg: "#EDE9DF",
        surface: "#E0DBD0",
        ink: "#14171C",
        muted: "#353B45",
        accent: "#B83209",
        border: "rgba(20, 23, 28, 0.2)",
        isDark: false,
      },
      typography: {
        displayFont: "serif",
        bodyFont: "sans",
      },
      layout: "immersive-hero",
      scene: "wireframe-prism",
      motion: "kinetic-3d",
      sections: [
        "hero",
        "interactive-demo",
        "feature-bento",
        "downloads",
        "changelog",
      ],
    },
    benchmarks: [
      { label: "Stream Start", value: "<250", unit: "ms" },
      { label: "Audio Engine", value: "Hi-Fi", unit: "AAC/FLAC" },
      { label: "RAM Usage", value: "38", unit: "MB" },
    ],
    highlights: [
      "Instant station switching with low-latency adaptive buffering",
      "Compact Windows mini-player & Android background playback",
      "Sleep timer, favorites dial, and custom stream URL support",
      "Warm analog-inspired frequency dial and zero audio ads",
    ],
    requirements: "Android 8.0+ or Windows 10 / 11 (64-bit)",
    downloads: [
      {
        platform: "Android",
        label: "Android (.apk)",
        filename: "ShamsRadio-1.6.0.apk",
        url: "#download-shamsradio-android",
      },
      {
        platform: "Windows",
        label: "Windows (.exe)",
        filename: "ShamsRadio-1.6.0-win-x64.exe",
        url: "#download-shamsradio-win",
      },
    ],
    changelog: [
      {
        version: "v1.6.0",
        date: "Dec 2026",
        notes: "Added Windows desktop mini-player and hardware media key support.",
      },
      {
        version: "v1.5.2",
        date: "Oct 2026",
        notes: "Introduced 64KB adaptive FIFO jitter guard and FLAC stream pass-through.",
      },
      {
        version: "v1.4.0",
        date: "Aug 2026",
        notes: "Rebuilt Android foreground audio service with zero-wakelock sleep timer.",
      },
    ],
    ar: {
      name: "راديو شمس",
      tagline: "بث إذاعي مباشر عالمي وعربي للأندرويد والويندوز.",
      description:
        "جهاز استقبال إذاعي دافئ وأنيق صُمم للاستماع المستمر بدون تقطيع. استمع لإذاعات القرآن، الثقافة، الأخبار، والموسيقى الهادئة مع تشغيل سريع ومشغل مصغر لسطح المكتب.",
      categoryLabel: "صوتيات وإذاعة",
      highlights: [
        "تنقل فوري بين المحطات مع معالجة ذكية للبث لتقليل التقطيع",
        "مشغل مصغّر أنيق للويندوز وتشغيل في الخلفية للأندرويد",
        "مؤقت نوم، قائمة مفضلة، وإمكانية إضافة روابط بث مخصصة",
        "واجهة مستوحاة من أجهزة الراديو الكلاسيكية بدون إعلانات صوتية",
      ],
      requirements: "أندرويد 8.0+ أو ويندوز 10 / 11 (64-بت)",
      benchmarks: [
        { label: "استهلاك الذاكرة", value: "28", unit: "م.ب خمول" },
        { label: "التشغيل الفوري", value: "180", unit: "مللي ثانية" },
        { label: "بدون إعلانات", value: "100%", unit: "بث نقي" },
      ],
      downloadLabels: {
        Android: "حزمة أندرويد (APK)",
        Windows: "مثبّت ويندوز (EXE)",
      },
      platformLabels: {
        Android: "أندرويد",
        Windows: "ويندوز",
      },
      changelog: [
        {
          version: "v1.6.0",
          date: "ديسمبر 2026",
          notes: "إضافة المشغل المصغر للويندوز ودعم أزرار التحكم من لوحة المفاتيح.",
        },
        {
          version: "v1.5.2",
          date: "أكتوبر 2026",
          notes: "إضافة مخزن حماية التقطيع الذكي (64KB FIFO) ودعم البث عالي الدقة FLAC.",
        },
        {
          version: "v1.4.0",
          date: "أغسطس 2026",
          notes: "إعادة بناء خدمة التشغيل في الخلفية للأندرويد مع مؤقت نوم موفر للطاقة.",
        },
      ],
    },
  },
  {
    id: "khayal",
    index: "03",
    name: "Khayal",
    tagline: "Professional digital painting & illustration studio for Windows.",
    description:
      "Built for illustrators, concept artists, and calligraphers. Khayal delivers a GPU-accelerated brush engine, natural paper physics, layered PSD/PNG export, and stylus pressure precision on Windows.",
    category: "Creative",
    version: "v3.0.0",
    releaseDate: "Nov 2026",
    size: "74 MB",
    platforms: ["Windows"],
    motif: "concentric-arcs",
    accentColor: "#F0C674",
    identity: {
      palette: {
        bg: "#FAF4E8",
        surface: "#EFE3CE",
        ink: "#142238",
        muted: "#54637B",
        accent: "#9A5A1E",
        border: "rgba(20, 34, 56, 0.16)",
        isDark: false,
      },
      duskPalette: {
        bg: "#0F1A2B",
        surface: "#18263D",
        ink: "#F4F1EA",
        muted: "#A8B5C9",
        accent: "#F0C674",
        border: "rgba(240, 198, 116, 0.24)",
        isDark: true,
      },
      typography: {
        displayFont: "thmanyah-display",
        bodyFont: "thmanyah-sans",
      },
      layout: "bento-instrument",
      scene: "gradient-mesh",
      motion: "snappy-tech",
      sections: [
        "hero",
        "interactive-demo",
        "showcase-gallery",
        "feature-bento",
        "benchmarks",
        "downloads",
        "changelog",
      ],
    },
    benchmarks: [
      { label: "Brushes & Tools", value: "20+", unit: "Natural Nibs" },
      { label: "Studio Themes", value: "10", unit: "Dark & Light" },
      { label: "Export Formats", value: "SVG", unit: "PNG · WebP · MP4" },
    ],
    highlights: [
      "Arabic Calligraphy nib pen with 45° angle presets, hand stabilizer & practice sheets",
      "20+ brushes & tools including watercolor, charcoal, metallic, spectrum & magic spray",
      "8-axis Mandala radial symmetry, geometric ruler, and grid snapping",
      "Full non-destructive layer manager with opacity, locking & clipart coloring stamps",
      "10 built-in studio themes, focus mode, and PNG/JPEG/WebP/SVG + timelapse export",
    ],
    requirements: "Windows 10 / 11 (64-bit) · DirectX 12 GPU",
    downloads: [
      {
        platform: "Windows",
        label: "Windows Installer (.exe)",
        filename: "Khayal-3.0.0-win-x64.exe",
        url: "#download-khayal-win",
      },
    ],
    changelog: [
      {
        version: "v3.0.0",
        date: "Nov 2026",
        notes: "New DirectX 12 brush pipeline, calligraphy nibs, and 16K canvas support.",
      },
    ],
    ar: {
      name: "خيال",
      tagline: "استوديو رسم رقمي وتلوين احترافي لنظام ويندوز.",
      description:
        "مصمم للرسامين والمصممين والخطاطين. يقدم خيال محرك فرشاة مسرّع بالمعالج الرسومي، محاكاة واقعية لملمس الورق والألوان، طبقات احترافية، ودعم كامل لحساسية القلم الضوئي على ويندوز.",
      categoryLabel: "إبداع وتصميم",
      highlights: [
        "قلم خط عربي متكامل بزاوية سن 45°، مثبت يد ذكي، وأوراق تدريب وتشخيص للخط",
        "أكثر من 20 أداة وفرشاة: ألوان مائية، فحم، طباشير، طيفية، معدنية، ورش سحري",
        "رسم متماثل ومندالا ثماني المحاور مع مسطرة هندسية والتصاق بالشبكة",
        "نظام طبقات متكامل مع التحكم في الشفافية، القفل، ومكتبة قصاصات للتلوين",
        "10 ثيمات للمرسم (داكنة وفاتحة)، وضع التركيز، وتصدير PNG/WebP/SVG وفيديو تايم لابس",
      ],
      requirements: "ويندوز 10 / 11 (64-بت) · كارت شاشة DirectX 12",
      benchmarks: [
        { label: "أدوات وفرش", value: "+20", unit: "فرشاة احترافية" },
        { label: "ثيمات المرسم", value: "10", unit: "داكنة وفاتحة" },
        { label: "صيغ التصدير", value: "SVG", unit: "PNG · WebP · فيديو" },
      ],
      downloadLabels: {
        Windows: "مثبّت ويندوز (EXE)",
      },
      platformLabels: {
        Windows: "ويندوز",
      },
      changelog: [
        {
          version: "v3.0.0",
          date: "نوفمبر 2026",
          notes: "محرك فرش DirectX 12 جديد، أقلام خط عربي، ودعم لوحات حتى 16K.",
        },
      ],
    },
  },
  {
    id: "baseera",
    index: "04",
    name: "Baseera",
    tagline: "Evidence-informed dyslexia support & reading therapy for children.",
    description:
      "Designed with educators and specialists to help children with dyslexia build reading confidence. Baseera pairs dyslexia-friendly typography, syllable color-coding, guided audio pacing, and playful daily exercises on Android.",
    category: "Education",
    version: "v1.4.0",
    releaseDate: "Dec 2026",
    size: "31 MB",
    platforms: ["Android"],
    motif: "pyramid-mirror",
    accentColor: "#2A7B76",
    identity: {
      palette: {
        bg: "#F2F6F4",
        surface: "#E2ECE8",
        ink: "#152927",
        muted: "#4C6B67",
        accent: "#2A7B76",
        border: "rgba(42, 123, 118, 0.2)",
        isDark: false,
      },
      duskPalette: {
        bg: "#0F1A18",
        surface: "#172825",
        ink: "#EAF4F2",
        muted: "#9EC2BC",
        accent: "#58B8B0",
        border: "rgba(88, 184, 176, 0.24)",
        isDark: true,
      },
      typography: {
        displayFont: "grotesk",
        bodyFont: "sans",
      },
      layout: "minimal-spec",
      scene: "particle-field",
      motion: "calm-editorial",
      sections: [
        "hero",
        "benchmarks",
        "feature-bento",
        "downloads",
        "changelog",
      ],
    },
    benchmarks: [
      { label: "Line Spacing", value: "1.8x", unit: "Dyslexia-Safe" },
      { label: "Age Group", value: "5–12", unit: "Years" },
      { label: "Privacy", value: "100%", unit: "On-Device" },
    ],
    highlights: [
      "High-legibility letterforms with adjustable letter & line spacing",
      "Interactive phonological awareness & syllable-splitting games",
      "Calm low-glare color overlays to reduce visual stress",
      "Parent & specialist progress tracker stored locally on device",
    ],
    requirements: "Android 8.0+ · Tablet & Phone optimized",
    downloads: [
      {
        platform: "Android",
        label: "Android APK (.apk)",
        filename: "Baseera-1.4.0.apk",
        url: "#download-baseera-android",
      },
    ],
    changelog: [
      {
        version: "v1.4.0",
        date: "Dec 2026",
        notes: "Added syllable color-highlighting, gentle audio pacing, and tablet layout.",
      },
    ],
    ar: {
      name: "بصيرة",
      tagline: "تطبيق علاجي وتعليمي لمعالجة عسر القراءة (الديسلكسيا) عند الأطفال.",
      description:
        "صُمم بالتعاون مع مختصين لمساعدة الأطفال ذوي عسر القراءة على بناء الثقة في القراءة. يجمع بصيرة بين خطوط واضحة مريحة للعين، وتلوين المقاطع الصوتية، والتدرج السمعي، وتمارين يومية ممتعة على أندرويد.",
      categoryLabel: "تعليم وصحة",
      highlights: [
        "خطوط عالية الوضوح مع إمكانية ضبط المسافات بين الحروف والأسطر",
        "ألعاب تفاعلية للوعي الصوتي وتقسيم الكلمات إلى مقاطع",
        "مرشحات ألوان هادئة لتقليل الإجهاد البصري أثناء القراءة",
        "متابعة تقدم الطفل للأهل والمختصين محفوظة محلياً على الجهاز",
      ],
      requirements: "أندرويد 8.0 فأحدث · متوافق مع الهواتف والأجهزة اللوحية",
      benchmarks: [
        { label: "تنظيم الخط", value: "مرن", unit: "مسافات وتباعد" },
        { label: "جلسات يومية", value: "10 د", unit: "تدريب هادئ" },
        { label: "الخصوصية", value: "100%", unit: "على الجهاز" },
      ],
      downloadLabels: {
        Android: "حزمة أندرويد (APK)",
      },
      platformLabels: {
        Android: "أندرويد",
      },
      changelog: [
        {
          version: "v1.4.0",
          date: "ديسمبر 2026",
          notes: "إضافة تمييز المقاطع الصوتية بالألوان، التدرج السمعي، وواجهة التابلت.",
        },
      ],
    },
  },
];
