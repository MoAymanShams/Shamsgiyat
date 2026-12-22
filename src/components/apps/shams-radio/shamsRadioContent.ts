export interface PipelineStage {
  index: string;
  code: string;
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  summaryEn: string;
  spec: string;
}

export interface BroadcastRealm {
  index: string;
  band: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
}

export interface FrequencyChapter {
  id: string;
  freq: string;
  code: string;
  labelAr: string;
  labelEn: string;
}

export const FREQUENCY_CHAPTERS: FrequencyChapter[] = [
  { id: "ch-hero", freq: "88.0", code: "01", labelAr: "البداية", labelEn: "Capture" },
  { id: "ch-manifesto", freq: "90.8", code: "02", labelAr: "البيان", labelEn: "Manifesto" },
  { id: "ch-pipeline", freq: "93.6", code: "03", labelAr: "المسار", labelEn: "Pipeline" },
  { id: "ch-spectrum", freq: "96.4", code: "04", labelAr: "الطيف", labelEn: "Spectrum" },
  { id: "ch-specs", freq: "99.2", code: "05", labelAr: "المواصفات", labelEn: "Specs" },
  { id: "ch-purity", freq: "102.0", code: "06", labelAr: "النقاء", labelEn: "Purity" },
  { id: "ch-benchmarks", freq: "104.8", code: "07", labelAr: "الأداء", labelEn: "Metrics" },
  { id: "downloads", freq: "108.0", code: "08", labelAr: "التحميل", labelEn: "Download" },
];

export const MANIFESTO_PILLARS = [
  {
    code: "01 // ZERO ADS",
    titleAr: "بث نقي 100% بلا مقاطعة",
    titleEn: "100% Uninterrupted Pure Broadcast",
    highlightAr: "180 مللي ثانية",
    highlightEn: "180 milliseconds",
    bodyAr:
      "لا إعلانات صوتية محقونة قبل البث، ولا نوافذ منبثقة تفصل خشوع التلاوة أو تركيز العمل. الصوت يبدأ في أقل من 180 مللي ثانية.",
    bodyEn:
      "Zero pre-roll audio ads and zero popups interrupting recitation or deep work. Direct stream lock in under 180 milliseconds.",
  },
  {
    code: "02 // ZERO TELEMETRY",
    titleAr: "خصوصية مطلقة بلا وسطاء",
    titleEn: "Zero Middlemen & Zero Tracking",
    highlightAr: "صفر تتبع",
    highlightEn: "zero telemetry",
    bodyAr:
      "يتصل التطبيق مباشرة بمصادر البث الرسمية عبر HTTPS دون تمرير استماعك على خوادم تتبع أو تحليل سلوك.",
    bodyEn:
      "Connects directly to official broadcast origins over HTTPS without routing your listening habits through telemetry proxies.",
  },
  {
    code: "03 // ALWAYS STEADY",
    titleAr: "ثبات صوتي على أضعف الشبكات",
    titleEn: "Resilient Audio on Weak Networks",
    highlightAr: "بث نقي 100%",
    highlightEn: "adaptive buffer",
    bodyAr:
      "محرك تخزين مؤقت تكيفي يمتص تذبذب شبكات المحمول ويعيد ربط الإشارة تلقائياً دون صمت مفاجئ.",
    bodyEn:
      "An adaptive ring buffer absorbs mobile network jitter and silently re-locks dropped packets before silence hits your ears.",
  },
];

export const AUDIO_PIPELINE_STAGES: PipelineStage[] = [
  {
    index: "01",
    code: "STAGE_01 // STREAM INGEST",
    titleAr: "التقاط المصدر المباشر",
    titleEn: "Direct Stream Ingest",
    summaryAr:
      "حل فوري لروابط HTTPS وHLS وShoutcast/Icecast مع التحقق من الشهادات وإعادة التوجيه الذكي دون وسيط.",
    summaryEn:
      "Instant resolution for HTTPS, HLS, Shoutcast, and Icecast origins with strict TLS checks and zero proxy overhead.",
    spec: "TLS 1.3 · DIRECT ORIGIN",
  },
  {
    index: "02",
    code: "STAGE_02 // JITTER GUARD",
    titleAr: "مخزن حماية التقطيع الذكي",
    titleEn: "Adaptive 64KB Jitter Guard",
    summaryAr:
      "ذاكرة حلقية توازن بين سرعة التشغيل الفوري وبين امتصاص تقلبات إشارة الواي فاي والبيانات الخلوية.",
    summaryEn:
      "A dynamic FIFO ring buffer balancing instant startup latency against sudden Wi-Fi and cellular packet drops.",
    spec: "64KB FIFO · <180MS LOCK",
  },
  {
    index: "03",
    code: "STAGE_03 // 32-BIT DSP",
    titleAr: "معالج الإشارة الرقمي",
    titleEn: "32-Bit Floating DSP Core",
    summaryAr:
      "فك تشفير عالي الدقة لصيغ AAC وFLAC وMP3 مع منحنى توازن صوتي دافئ مريح للأذن في الاستماع الطويل.",
    summaryEn:
      "High-precision decoding for AAC, FLAC, and MP3 paired with a warm analog-inspired curve for fatigue-free listening.",
    spec: "AAC / FLAC · 28MB RAM",
  },
  {
    index: "04",
    code: "STAGE_04 // DESKTOP SINK",
    titleAr: "تكامل ويندوز والمشغل المصغّر",
    titleEn: "Windows WASAPI & Mini-Player",
    summaryAr:
      "إخراج صوتي مباشر عبر WASAPI مع دعم كامل لأزرار الوسائط في لوحة المفاتيح ووضع مصغّر عائم لسطح المكتب.",
    summaryEn:
      "Low-latency WASAPI audio sink with native hardware media key support and an unobtrusive desktop mini-player.",
    spec: "WIN 10/11 X64 · WASAPI",
  },
  {
    index: "05",
    code: "STAGE_05 // MOBILE SERVICE",
    titleAr: "خدمة الخلفية للأندرويد",
    titleEn: "Android Foreground Audio",
    summaryAr:
      "تشغيل مستمر عند إغلاق الشاشة بأقل استهلاك للبطارية، مع مؤقت نوم دقيق وقائمة مفضلة محلية.",
    summaryEn:
      "Battery-conscious foreground playback when the screen is off, paired with a zero-wakelock sleep timer.",
    spec: "ANDROID 8.0+ · BACKGROUND",
  },
];

export const BROADCAST_REALMS: BroadcastRealm[] = [
  {
    index: "01",
    band: "98.2 — 99.8 MHz",
    titleAr: "القرآن الكريم والتلاوات",
    titleEn: "Holy Quran & Recitations",
    descAr:
      "بث متواصل لإذاعات القرآن الكريم من القاهرة ومكة والمدينة بأعلى نقاء صوتي وعلى مدار الساعة.",
    descEn:
      "Continuous 24/7 broadcasts from Cairo, Makkah, and Madinah in crystal-clear fidelity.",
  },
  {
    index: "02",
    band: "100.4 — 102.0 MHz",
    titleAr: "الثقافة والأدب العربي",
    titleEn: "Arabic Culture & Literature",
    descAr:
      "برامج حوارية، أمسيات شعرية، وتاريخ إذاعي عربي موثّق للاستماع الواعي والعميق.",
    descEn:
      "Curated cultural talks, poetry readings, and timeless Arabic radio archives.",
  },
  {
    index: "03",
    band: "92.6 — 95.4 MHz",
    titleAr: "الأخبار والتقارير المباشرة",
    titleEn: "Live News & Briefings",
    descAr:
      "متابعة لحظية للنشرات الإخبارية والتحليلات الاقتصادية والتقنية دون ضجيج بصري.",
    descEn:
      "Real-time news bulletins, world affairs, and tech briefings without visual clutter.",
  },
  {
    index: "04",
    band: "104.8 — 108.0 MHz",
    titleAr: "موجات التركيز والتراث",
    titleEn: "Deep Focus & Heritage",
    descAr:
      "موجات هادئة للعمل والبرمجة والقراءة، مع دعم إضافة روابط البث الخاصة بك يدوياً.",
    descEn:
      "Calm ambient streams for coding and reading, plus custom user stream URL support.",
  },
];

export const PLATFORM_SPECS = [
  {
    platform: "Android (.apk)",
    badgeAr: "هواتف وأجهزة أندرويد",
    badgeEn: "Mobile & Tablet",
    os: "Android 8.0+ (API 26+)",
    engine: "ExoPlayer / Media3 Native",
    footprint: "28 MB Idle RAM",
    highlightsAr: [
      "خدمة تشغيل في الخلفية موفرة للبطارية",
      "دعم أزرار السماعات والبلوتوث (AVRCP)",
      "مؤقت نوم وإيقاف تلقائي عند المكالمات",
    ],
    highlightsEn: [
      "Battery-optimized foreground playback service",
      "Full Bluetooth & headset media button support",
      "Precision sleep timer & call-ducking",
    ],
  },
  {
    platform: "Windows (.exe)",
    badgeAr: "أجهزة سطح المكتب",
    badgeEn: "Desktop 64-bit",
    os: "Windows 10 / 11 (x64)",
    engine: "Native WASAPI Audio Sink",
    footprint: "38 MB Active RAM",
    highlightsAr: [
      "مشغل مصغّر أنيق يلتصق بركن الشاشة",
      "دعم أزرار الوسائط في لوحة المفاتيح",
      "قائمة مفضلة سريعة وإضافة روابط مخصصة",
    ],
    highlightsEn: [
      "Compact mini-player pinned to screen corner",
      "Hardware keyboard media-key integration",
      "Instant favorites dial & custom URL ingest",
    ],
  },
];

export const MEMORY_FOOTPRINT = [
  {
    labelAr: "راديو شمس — أندرويد (خمول)",
    labelEn: "Shams Radio — Android (Idle)",
    mb: 28,
    maxMb: 400,
    highlight: true,
  },
  {
    labelAr: "راديو شمس — ويندوز (نشط)",
    labelEn: "Shams Radio — Windows (Active)",
    mb: 38,
    maxMb: 400,
    highlight: true,
  },
  {
    labelAr: "تطبيقات البث المغلّفة بالويب (Electron)",
    labelEn: "Typical Electron / Web-Wrapper Player",
    mb: 340,
    maxMb: 400,
    highlight: false,
  },
];

export const IC_PINOUT_SPECS = [
  { pin: "PIN_01", name: "PROTOCOLS", value: "HTTPS · HLS · Icecast · Shoutcast" },
  { pin: "PIN_02", name: "CODECS", value: "AAC-LC · HE-AAC · FLAC · MP3" },
  { pin: "PIN_03", name: "TRANSPORT", value: "TLS 1.3 Strict · Zero Proxy" },
  { pin: "PIN_04", name: "BUFFER", value: "64 KB Adaptive FIFO Ring" },
  { pin: "PIN_05", name: "TELEMETRY", value: "0 Bytes Sent · Local Favorites Only" },
  { pin: "PIN_06", name: "INTEGRITY", value: "Signed Binary · SHA-256 Verified" },
];

export const RELEASE_TAGS: Record<string, { label: string; tone: "accent" | "emerald" | "muted" }> = {
  "v1.6.0": { label: "DESKTOP", tone: "accent" },
  "v1.5.2": { label: "ENGINE", tone: "emerald" },
  "v1.4.0": { label: "ANDROID", tone: "muted" },
};

export const RADIO_FAQS = [
  {
    qAr: "هل يتطلب راديو شمس إنشاء حساب أو تسجيل دخول؟",
    qEn: "Does Shams Radio require an account or sign-in?",
    aAr: "لا. يعمل التطبيق فوراً دون أي حساب أو جمع بيانات؛ قائمة المفضلة وإعداداتك تُحفظ محلياً على جهازك فقط.",
    aEn: "No. Shams Radio works immediately with zero accounts or data collection; favorites stay strictly local on your device.",
  },
  {
    qAr: "هل يمكنني إضافة رابط محطة إذاعية مخصصة؟",
    qEn: "Can I add my own custom stream URL?",
    aAr: "نعم. يدعم التطبيق روابط البث المباشر بصيغ HLS وIcecast وShoutcast وMP3/AAC وإضافتها لقائمة المفضلة.",
    aEn: "Yes. You can paste any direct HLS, Icecast, Shoutcast, or MP3/AAC stream URL and pin it to your favorites.",
  },
  {
    qAr: "هل يعمل البث في الخلفية عند إغلاق شاشة أندرويد؟",
    qEn: "Does playback continue in the background on Android?",
    aAr: "نعم، عبر خدمة تشغيل أمامية موفرة للبطارية مع تحكم كامل من شريط الإشعارات وأزرار البلوتوث ومؤقت نوم.",
    aEn: "Yes, via a battery-efficient foreground service with lock-screen controls, Bluetooth AVRCP keys, and a sleep timer.",
  },
  {
    qAr: "كيف أتأكد من سلامة ملف التحميل؟",
    qEn: "How can I verify the downloaded installer is authentic?",
    aAr: "كل إصدار موقّع رقمياً ومرفق ببصمة SHA-256 في قسم التحميل أسفل الصفحة وبصفحة التحقق (/verify).",
    aEn: "Every release is signed with a published SHA-256 checksum right inside the download section and on /verify.",
  },
];

export const SIGNAL_PURITY_COMPARE = {
  legacy: {
    tagAr: "بث تقليدي مزدحم",
    tagEn: "CONVENTIONAL STREAM",
    titleAr: "ضجيج وإعلانات وتقطيع",
    titleEn: "Ads, Trackers & Buffering",
    itemsAr: [
      "إعلانات صوتية محقونة قبل بدء الإذاعة",
      "خوادم تتبع وسيطة تجمع بيانات استماعك",
      "تقطيع مفاجئ عند ضعف إشارة المحمول",
      "استهلاك ذاكرة مرتفع (250–400 م.ب)",
    ],
    itemsEn: [
      "Pre-roll audio ads injected before tuning",
      "Middleman analytics tracking listening habits",
      "Abrupt silence on cellular signal drops",
      "Bloated web-wrapper memory (250–400 MB)",
    ],
  },
  shams: {
    tagAr: "راديو شمس · نقي 100%",
    tagEn: "SHAMS RADIO · PURE",
    titleAr: "إشارة مباشرة ومستقرة",
    titleEn: "Direct, Pure & Instant",
    itemsAr: [
      "تشغيل مباشر في 180 مللي ثانية بلا إعلانات",
      "اتصال TLS 1.3 مباشر بالمصدر بلا تتبع",
      "ذاكرة 64KB FIFO تحمي الصوت من التقطيع",
      "استهلاك خفيف جداً (28–38 م.ب فقط)",
    ],
    itemsEn: [
      "Direct lock in 180 ms with zero audio ads",
      "Strict TLS 1.3 origin link, zero tracking",
      "64KB FIFO guard absorbs network jitter",
      "Featherweight footprint (28–38 MB RAM)",
    ],
  },
};

export const CHECKSUM_PREVIEW = {
  android: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
  windows: "8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4",
};
