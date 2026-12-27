export interface SolarMoment {
  phase: "dawn" | "duha" | "noon" | "asr" | "dusk" | "night";
  labelAr: string;
  labelEn: string;
  lineAr: string;
  lineEn: string;
  elevationDeg: number;
}

/**
 * Lightweight, zero-dependency solar phase estimator from local clock.
 * Smooth sinusoidal arc approximating elevation relative to 06:00–18:00.
 */
export function getSolarMoment(now: Date = new Date()): SolarMoment {
  const hourFloat = now.getHours() + now.getMinutes() / 60;
  const elevationDeg = Math.round(
    Math.sin(((hourFloat - 6) / 12) * Math.PI) * 68
  );

  if (hourFloat >= 5 && hourFloat < 7) {
    return {
      phase: "dawn",
      labelAr: "الفجر",
      labelEn: "Dawn",
      lineAr: "الضوء الأول يتسلل بهدوء خلف الأفق.",
      lineEn: "First light gathers quietly along the horizon.",
      elevationDeg,
    };
  }
  if (hourFloat >= 7 && hourFloat < 11.5) {
    return {
      phase: "duha",
      labelAr: "الضحى",
      labelEn: "Duha",
      lineAr: "سماء صافية وإشراقة دافئة للعمل الهادئ.",
      lineEn: "Clear morning warmth tuned for focused craft.",
      elevationDeg,
    };
  }
  if (hourFloat >= 11.5 && hourFloat < 14.5) {
    return {
      phase: "noon",
      labelAr: "الذروة",
      labelEn: "Zenith",
      lineAr: "الشمس في كبد السماء والظلال أقصر ما تكون.",
      lineEn: "The sun stands high and shadows pull close.",
      elevationDeg,
    };
  }
  if (hourFloat >= 14.5 && hourFloat < 17.5) {
    return {
      phase: "asr",
      labelAr: "العصر",
      labelEn: "Afternoon",
      lineAr: "دفء مائل يطيل الظلال برقة على الورق.",
      lineEn: "Slanted warmth stretching quiet shadows across paper.",
      elevationDeg,
    };
  }
  if (hourFloat >= 17.5 && hourFloat < 20) {
    return {
      phase: "dusk",
      labelAr: "الغسق",
      labelEn: "Dusk",
      lineAr: "ألوان التراكوتا والعنبر تحكي نهاية النهار.",
      lineEn: "Terracotta and umber close the day softly.",
      elevationDeg,
    };
  }
  return {
    phase: "night",
    labelAr: "الليل",
    labelEn: "Night",
    lineAr: "هدوء السماء… لكن الشمس لا تغيب، فقط تعبر للأفق الآخر.",
    lineEn: "A quiet sky—the sun merely crosses to another horizon.",
    elevationDeg,
  };
}

export function triggerEclipse() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event("shams:eclipse"));
}

export function triggerPartialEclipse() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event("shams:partial-eclipse"));
}

export function triggerDuskPulse() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event("shams:dusk-pulse"));
}

export function triggerSolarStorm() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event("shams:solar-storm"));
}

export function triggerSunrise() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event("shams:sunrise"));
}

export function triggerTotalEclipse() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event("shams:total-eclipse"));
}

/**
 * Normalizes Arabic & Latin search strings so variants like
 * نبضة / نبضه, عاصفة / عاصفه, and أ/إ/آ match seamlessly.
 */
export function normalizeSearchText(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, "") // strip tashkeel
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/\s+/g, " ");
}

export interface SolarSecret {
  id: string;
  surface: "Ctrl+K" | "Console" | "SHA-256" | "Interaction";
  surfaceAr: string;
  titleAr: string;
  titleEn: string;
  clueAr: string;
  clueEn: string;
  triggerAr: string;
  triggerEn: string;
  commands?: string[];
  action?: () => void;
}

export const SOLAR_SECRETS: SolarSecret[] = [
  {
    id: "conjunction",
    surface: "Ctrl+K",
    surfaceAr: "بحث · Console",
    titleAr: "اقتران",
    titleEn: "Conjunction",
    clueAr: "قرصان يتلاقيان فوق الصفحة كلها لحظة عابرة قبل أن يفترقا.",
    clueEn: "Two discs meet diagonally across the viewport before parting.",
    triggerAr: "اقتران · أو كسوف",
    triggerEn: "conjunction · or eclipse",
    commands: ["shamsgiyat.eclipse()"],
    action: triggerEclipse,
  },
  {
    id: "total-eclipse",
    surface: "Ctrl+K",
    surfaceAr: "بحث · Console",
    titleAr: "كسوف كلي",
    titleEn: "Total Eclipse",
    clueAr: "يصعد قمر من خلف الكثبان ليغطي شمس الواجهة ويبدّل ليلها مؤقتاً.",
    clueEn: "A dark moon rises behind the dunes over the hero sun and dims the sky.",
    triggerAr: "كسوف كلي",
    triggerEn: "total eclipse",
    commands: ["shamsgiyat.totalEclipse()"],
    action: triggerTotalEclipse,
  },
  {
    id: "mini-eclipse",
    surface: "Ctrl+K",
    surfaceAr: "بحث · Console",
    titleAr: "كسوف التبويب",
    titleEn: "Mini Eclipse",
    clueAr: "أصغر كسوف في الموقع — يزور أيقونة التبويب وعنوانه فقط.",
    clueEn: "The smallest eclipse — quietly visits the browser tab icon and title.",
    triggerAr: "كسوف التبويب",
    triggerEn: "mini eclipse",
    commands: ["shamsgiyat.miniEclipse()"],
    action: triggerPartialEclipse,
  },
  {
    id: "pulse",
    surface: "Ctrl+K",
    surfaceAr: "بحث · Console",
    titleAr: "نبضة شمسية",
    titleEn: "Solar Pulse",
    clueAr: "نبضتان متتاليتان تبدّلان الضحى والغسق وتهزّان الكثبان الرملية.",
    clueEn: "A double solar heartbeat flips Daylight and Dusk while accelerating the dunes.",
    triggerAr: "نبضة",
    triggerEn: "pulse",
    commands: ["shamsgiyat.pulse()"],
    action: triggerDuskPulse,
  },
  {
    id: "storm",
    surface: "Ctrl+K",
    surfaceAr: "بحث · Console",
    titleAr: "عاصفة شمسية",
    titleEn: "Solar Storm",
    clueAr: "شرارة دافئة سريعة تعبر الحافة العلوية للصفحة.",
    clueEn: "A swift warm spark races across the top edge of the page.",
    triggerAr: "عاصفة",
    triggerEn: "solar storm",
    commands: ["shamsgiyat.storm()"],
    action: triggerSolarStorm,
  },
  {
    id: "sunrise",
    surface: "Ctrl+K",
    surfaceAr: "بحث · Console",
    titleAr: "إعادة الشروق",
    titleEn: "Replay Sunrise",
    clueAr: "يعيد عرض حركة شروق الشمس السينمائية التي تفتتح الموقع.",
    clueEn: "Replays the cinematic opening sunrise animation.",
    triggerAr: "شروق",
    triggerEn: "sunrise",
    commands: ["shamsgiyat.sunrise()"],
    action: triggerSunrise,
  },
  {
    id: "console-sky",
    surface: "Console",
    surfaceAr: "وحدة المطوّرين",
    titleAr: "رصد الشمس ومصر",
    titleEn: "Solar Clock & Origin",
    clueAr: "مسار الشمس حسب ساعتك المحلية، وبطاقة الاستوديو في وحدة المطوّرين.",
    clueEn: "Your local solar arc and the independent studio card inside DevTools.",
    triggerAr: "تُشغَّل مباشرة من Console",
    triggerEn: "Run directly in DevTools Console",
    commands: ["shamsgiyat.sun()", "shamsgiyat.egypt()"],
  },
  {
    id: "sha-words",
    surface: "SHA-256",
    surfaceAr: "صفحة التحقق",
    titleAr: "كلمات لها بصمة",
    titleEn: "Secret Checksum Words",
    clueAr: "اكتب اسم الاستوديو أو مصر أو أحد التطبيقات داخل خانة الفحص اليدوي.",
    clueEn: "Type the studio name, Egypt, or any app name into the manual hash field.",
    triggerAr: "شمس · مصر · ضي · كسوف · وتزودوا · خيال · بصيرة · راديو شمس",
    triggerEn: "shams · egypt · sun · eclipse · watazawwadu · khayal · baseera · radio",
  },
  {
    id: "watermark",
    surface: "Interaction",
    surfaceAr: "تفاعل مباشر",
    titleAr: "الختم المائي والحبر الخفي",
    titleEn: "Watermark & Hidden Ink",
    clueAr: "حدّد نصاً طويلاً (Ctrl+A) أو انقر مرتين على اسم «الشمس».",
    clueEn: "Select a long passage (Ctrl+A) or double-click the word “Shams”.",
    triggerAr: "تحديد طويل · أو نقر مزدوج على «الشمس»",
    triggerEn: "Long select (Ctrl+A) · double-click “Shams”",
    commands: ["Ctrl+A"],
  },
  {
    id: "honest-mode",
    surface: "Ctrl+K",
    surfaceAr: "بحث · اختصار",
    titleAr: "وضع الصراحة المطلقة",
    titleEn: "Honest Mode",
    clueAr: "يترجم نصوص الصفحة الرئيسية من اللغة الرسمية إلى كلام صريح وساخر.",
    clueEn: "Translates home page copy from calm PR prose into brutally honest lines.",
    triggerAr: "صراحة",
    triggerEn: "honest",
    commands: ["Alt+H", "shamsgiyat.honest()"],
    action: () =>
      window.dispatchEvent(
        new CustomEvent("shams:secret-toggle", { detail: { id: "honest", source: "credits" } })
      ),
  },
  {
    id: "client-feedback",
    surface: "Ctrl+K",
    surfaceAr: "بحث · وحدة المطوّرين",
    titleAr: "محاكي العميل المستفز",
    titleEn: "Client Feedback Mode",
    clueAr: "عميل متردد يطلب تعديلات عشوائية جريئة (حتى ألوان الشمس والكثبان!).",
    clueEn: "An indecisive client fires bold last-minute edits across the entire site.",
    triggerAr: "عميل",
    triggerEn: "client",
    commands: ["shamsgiyat.client()"],
    action: () =>
      window.dispatchEvent(
        new CustomEvent("shams:secret-open", { detail: { id: "client-feedback", source: "credits" } })
      ),
  },
  {
    id: "solar-tantrum",
    surface: "Interaction",
    surfaceAr: "تفاعل مباشر",
    titleAr: "ضَجَر الشمس",
    titleEn: "Grumpy Sun",
    clueAr: "8 مسارات وحالات متباينة تظهر إذا واصلت النقر على أيقونة الشمس في الشريط العلوي.",
    clueEn: "8 escalating moods and dialogues when you keep poking the navbar sun.",
    triggerAr: "7 نقرات سريعة على أيقونة الشمس بالأعلى",
    triggerEn: "7 rapid clicks on the top navbar sun icon",
    action: () =>
      window.dispatchEvent(
        new CustomEvent("shams:secret-open", { detail: { id: "tantrum", source: "credits" } })
      ),
  },
  {
    id: "bug-whack",
    surface: "Ctrl+K",
    surfaceAr: "بحث · وحدة المطوّرين",
    titleAr: "اضرب الحشرة",
    titleEn: "Bug Whack",
    clueAr: "لعبة سريعة لمدة 15 ثانية مع مضاعف للسلسلة وحشرة ذهبية (+5).",
    clueEn: "15-second arcade round with streak multipliers and rare Golden Bugs (+5).",
    triggerAr: "حشرة · أو لعبة · أو سهر",
    triggerEn: "bug",
    commands: ["shamsgiyat.bug()"],
    action: () =>
      window.dispatchEvent(
        new CustomEvent("shams:secret-open", { detail: { id: "bug-whack", source: "credits" } })
      ),
  },
  {
    id: "radio-404",
    surface: "Ctrl+K",
    surfaceAr: "بحث · وحدة المطوّرين",
    titleAr: "راديو الإشارات 404.0",
    titleEn: "404.0 FM Signal Receiver",
    clueAr: "جهاز استقبال ترددات كلاسيكي بـ 3 قنوات ومؤشر قوة إشارة وتشويش أثيري.",
    clueEn: "Classic 3-frequency signal receiver with dial needle and static bursts.",
    triggerAr: "404 · أو fm",
    triggerEn: "404 · or fm",
    commands: ["shamsgiyat.radio()"],
    action: () =>
      window.dispatchEvent(
        new CustomEvent("shams:secret-open", { detail: { id: "radio-404", source: "credits" } })
      ),
  },
  {
    id: "overthinker",
    surface: "Ctrl+K",
    surfaceAr: "بحث · وحدة المطوّرين",
    titleAr: "عدّاد الفضول",
    titleEn: "Overthinker HUD",
    clueAr: "يرصد محلياً زمن التصفح والنقرات وتبديل الثيم مع تعليقات لحظية وتقييم ختامي.",
    clueEn: "Tracks local time, clicks, theme flips, and scroll habits with live quips.",
    triggerAr: "فضول · أو stats",
    triggerEn: "overthink · or stats",
    commands: ["shamsgiyat.stats()"],
    action: () =>
      window.dispatchEvent(
        new CustomEvent("shams:secret-open", { detail: { id: "overthinker", source: "credits" } })
      ),
  },
];
