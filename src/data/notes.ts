import type { StudioLang } from "@/data/i18n";

export type NoteCategory = "engineering" | "design" | "privacy";

export interface NoteCallout {
  label: string;
  text: string;
}

export interface NoteCodeBlock {
  label: string;
  content: string;
}

export interface NoteSection {
  id: string;
  heading: string;
  paragraphs: string[];
  points?: string[];
  quote?: string;
  callout?: NoteCallout;
  code?: NoteCodeBlock;
}

export interface LocalizedNote {
  title: string;
  excerpt: string;
  categoryLabel: string;
  readTime: string;
  sections: NoteSection[];
}

export interface StudioNote {
  slug: string;
  index: string;
  category: NoteCategory;
  publishedAt: string; // ISO date YYYY-MM-DD
  ar: LocalizedNote;
  en: LocalizedNote;
}

export function getLocalizedNote(
  note: StudioNote,
  lang: StudioLang
): LocalizedNote {
  return lang === "ar" ? note.ar : note.en;
}

export const STUDIO_NOTES: StudioNote[] = [
  {
    slug: "offline-first",
    index: "01",
    category: "privacy",
    publishedAt: "2026-12-10",
    ar: {
      title: "لماذا نبني تطبيقاتنا لتعمل 100% بدون إنترنت؟",
      excerpt:
        "كيف يحوّل التصميم المحلي أولاً (Offline-First) التطبيقات من خدمات مؤقتة تعتمد على السحابة إلى أدوات هادئة تدوم طويلاً وتحترم خصوصيتك.",
      categoryLabel: "الخصوصية والهندسة",
      readTime: "4 دقائق قراءة",
      sections: [
        {
          id: "instrument-not-account",
          heading: "التطبيق أداة لك، لا حساباً مؤقتاً لدينا",
          paragraphs: [
            "معظم التطبيقات الحديثة تتعامل مع الاتصال بالإنترنت كأنه شرط وجود. تفتح المصحف أو أداة رسم أو تطبيقاً تعليمياً لطفلك، فتجد شاشة تسجيل دخول، ومزامنة سحابية لا تحتاجها، وإعلانات تقطع تركيزك.",
            "في الشمس للبرمجيات نبدأ من سؤال معاكس: ما الذي يمنع أن يعمل هذا التطبيق بالكامل على جهازك؟ عندما نفصل القيمة الأساسية للتطبيق عن الخادم، يصبح المستخدم هو المالك الحقيقي لتجربته.",
          ],
          points: [
            "وتزودوا: المصحف العثماني، الأذكار، المسبحة، ومواقيت الصلاة تعمل محلياً بالكامل بدون إنترنت.",
            "بصيرة: سجل قراءة الطفل وتقدمه في المقاطع محفوظ محلياً على الجهاز بدون أي حساب سحابي.",
            "خيال: محرك الرسم والأدوات والمشاريع تعمل مباشرةً على جهازك عبر Windows Ink.",
            "راديو شمس: محطاتك المفضلة وتفضيلاتك تبقى محلياً بدون تتبع.",
          ],
          quote:
            "أفضل بيانات لا نخزّنها على خوادمنا هي البيانات التي لم نحتاجها من الأساس.",
        },
        {
          id: "speed-without-network",
          heading: "السرعة الحقيقية لا تحتاج شبكة سريعة",
          paragraphs: [
            "عندما يكون مصدر البيانات هو الذاكرة المحلية، تختفي حالات الانتظار المزعجة، وتصبح الاستجابة فورية سواء كنت في رحلة طيران، أو في مكان شبكته ضعيفة، أو توفّر باقة بياناتك.",
            "الإنترنت يصبح إضافة اختيارية تخدم المستخدم فقط: لتحميل تلاوة صوتية للاستماع لاحقاً، أو فتح بث إذاعي مباشر، أو التحقق من تحديث جديد.",
          ],
          callout: {
            label: "قاعدة معمارية",
            text: "إذا كان انقطاع الشبكة يعطّل الوظيفة الأساسية للتطبيق، فالميزة لم تُصمَّم لتكون محلية أولاً بعد. حتى موقع الويب نفسه يعرض شريطاً هادئاً (OfflineBanner) عند انقطاع الاتصال مع إبقاء النسخ المحفوظة متاحة.",
          },
        },
        {
          id: "longevity-and-trust",
          heading: "الاستقلالية والبقاء لسنوات",
          paragraphs: [
            "الخدمة السحابية قد تُغلق أو تغيّر سياستها في أي لحظة، أما التطبيق المحلي فيستمر في العمل بنفس الهدوء والجودة ما دام جهازك يعمل. ولهذا نُرفق أيضاً بصمة SHA-256 لكل إصدار رسمي في صفحة التحقق (/verify) حتى تتأكد من سلامة الملف بنفسك قبل تثبيته.",
          ],
          code: {
            label: "verify-checksum.ps1",
            content: `Get-FileHash -Path ".\\Shamsgiyat-Installer.exe" -Algorithm SHA256`,
          },
        },
      ],
    },
    en: {
      title: "Why We Build 100% Offline-First Applications",
      excerpt:
        "How offline-first architecture turns software from temporary cloud rentals into calm, durable instruments that genuinely respect your privacy.",
      categoryLabel: "Privacy & Engineering",
      readTime: "4 min read",
      sections: [
        {
          id: "instrument-not-account",
          heading: "An Instrument You Own, Not a Temporary Account",
          paragraphs: [
            "Most modern apps treat an internet connection as a prerequisite for existing. Open a reader, a drawing tool, or a learning app for a child and you are greeted by sign-in walls, unnecessary cloud sync, and attention-draining trackers.",
            "At Shamsgiyat we start with the opposite question: what actually needs a server? Separating core value from the cloud turns users back into genuine owners of their tools.",
          ],
          points: [
            "Watazawwadu: The Uthmani Mushaf, Adhkar, Tasbih, and prayer times operate 100% offline.",
            "Baseera: Reading sessions and syllable progress remain strictly on the Android device with zero accounts.",
            "Khayal: The drawing canvas, brushes, and projects run natively on Windows via Windows Ink.",
            "Shams Radio: Custom stream URLs and favorites stay local without tracking.",
          ],
          quote:
            "The safest personal data we can hold on our servers is the data we never asked for in the first place.",
        },
        {
          id: "speed-without-network",
          heading: "True Speed Does Not Wait for a Network",
          paragraphs: [
            "When local storage is the source of truth, loading spinners disappear. Interactions feel instantaneous whether you are on a flight, on a weak rural connection, or simply conserving battery and mobile data.",
            "The network becomes strictly optional: fetching an audio recitation for offline listening, streaming live stations in Shams Radio, or checking for a new release.",
          ],
          callout: {
            label: "Architectural Rule",
            text: "If losing connectivity breaks the core experience, the feature isn't offline-first yet. Even our website surfaces a calm OfflineBanner while keeping cached instruments accessible.",
          },
        },
        {
          id: "longevity-and-trust",
          heading: "Longevity Without Dependency",
          paragraphs: [
            "Cloud services shut down and pivot; local instruments keep working quietly for years. That is why every official installer ships with a SHA-256 checksum on /verify so you can confirm file integrity independently.",
          ],
          code: {
            label: "verify-checksum.ps1",
            content: `Get-FileHash -Path ".\\Shamsgiyat-Installer.exe" -Algorithm SHA256`,
          },
        },
      ],
    },
  },
  {
    slug: "solar-404",
    index: "02",
    category: "design",
    publishedAt: "2026-12-16",
    ar: {
      title: "رحلة تصميم ست صفحات 404 شمسية",
      excerpt:
        "بدلاً من رسالة خطأ جامدة، بنينا ست مشاهد فلكية متبدّلة تعبّر عن هوية الشمس: الأفق، الكسوف، الساعة الشمسية، التوهج، المدار غير المأهول، والأسطرلاب.",
      categoryLabel: "التصميم والحركة",
      readTime: "5 دقائق قراءة",
      sections: [
        {
          id: "why-craft-404",
          heading: "لماذا نهتم بصفحة يراها الزائر عند الخطأ؟",
          paragraphs: [
            "صفحة 404 هي لحظة ارتباك صغيرة. بدل أن تترك الزائر أمام رقم بارد وخلفية بيضاء، أردنا أن يشعر أنه ما زال داخل عالم الاستوديو — عالم تحكمه السماء والضوء والأدوات الفلكية.",
            "في كل زيارة لرابط غير موجود، تُختار نسخة واحدة عشوائياً بعد تحميل الصفحة دون وميض أو شريط تبديل يشتّت الانتباه، مع إبقاء زر العودة للرئيسية والدعم واضحَين في كل مشهد.",
          ],
          points: [
            "الأفق (Horizon): قرص شمس يصعد من خط أفقي هادئ.",
            "الكسوف (Eclipse): رقما الأربعة يظهران من خلف الشمس المكسوفة مع انزلاق النص على المدار.",
            "الساعة الشمسية (Sundial): عقرب وظلّه يدوران معاً من نقطة الارتكاز النحاسية نفسها.",
            "التوهج الشمسي (Solar Flare): شرائح ضوئية متدرجة مع نبض خفيف حي.",
            "المدار غير المأهول (Uncharted Orbit): شهاب 404 خارج عن المدار والنصوص موزعة على الأقواس.",
            "الأسطرلاب (Astrolabe): عضادة هندسية دقيقة مع ظهور متدرّج للعناصر.",
          ],
        },
        {
          id: "unified-tokens",
          heading: "ستة مشاهد، نظام لوني واحد",
          paragraphs: [
            "جمعنا المشاهد الستة تحت متغيرات CSS موحّدة حتى تحافظ على نفس التباين والوهج في الوضع النهاري (Daylight) والوضع الليلي (Dusk)، وفي اللغتين العربية والإنجليزية على حدٍ سواء.",
          ],
          code: {
            label: "globals.css — solar tokens",
            content: `--nf-accent: #dc6b41;
--nf-accent-deep: #ba4f2c;
--nf-orbit: rgba(244, 199, 161, 0.28);
--nf-glow-core: rgba(244, 199, 161, 0.34);`,
          },
          quote:
            "الهوية البصرية الحقيقية لا تظهر في الصفحة الرئيسية فقط، بل في تفاصيل الخطأ والتحميل والانتظار.",
        },
        {
          id: "perf-mode-lesson",
          heading: "درس حقيقي من وضع الأداء المنخفض",
          paragraphs: [
            "جميع الحركات مبنية بـ CSS نقي على خواص GPU (`transform` و`opacity`) بدون مكتبات ثقيلة. لكن أثناء الاختبار واجهنا مفاجأة ممتعة: شاشة التحميل كانت تبدو جامدة تماماً عند تفعيل وضع الأداء المنخفض (`html[data-perf=\"minimal\"]`).",
            "السبب كان قاعدة عامة تضبط `animation-duration: 0.001ms !important` على كل العناصر. الحل لم يكن حذف القاعدة، بل استثناء الحركات الوظيفية فقط — مثل حلقات التنفس في شاشة التحميل — حتى يظل المستخدم يرى أن الصفحة تتقدم فعلاً.",
          ],
          callout: {
            label: "ملحوظة هندسية",
            text: "افصل دائماً بين الحركات الزخرفية (يمكن تعطيلها بالكامل في وضع الأداء المنخفض) والحركات الوظيفية التي تخبر المستخدم أن عملية تحميل أو إرسال تحدث الآن.",
          },
        },
      ],
    },
    en: {
      title: "Designing Six Solar 404 Scenes",
      excerpt:
        "Instead of a cold dead end, we crafted six randomized astronomical scenes—Horizon, Eclipse, Sundial, Solar Flare, Uncharted Orbit, and Astrolabe.",
      categoryLabel: "Design & Motion",
      readTime: "5 min read",
      sections: [
        {
          id: "why-craft-404",
          heading: "Why Invest Craft Into a Missing Page?",
          paragraphs: [
            "A 404 page is a tiny moment of disorientation. Rather than dropping a visitor onto a blank error wall, we wanted the page to still feel unmistakably like Shamsgiyat—calm, luminous, and rooted in solar instruments.",
            "Each visit selects one scene at random on mount without flashing or showing a switcher bar, keeping navigation back to the home page and support effortless in every composition.",
          ],
          points: [
            "Horizon: A warm solar disc rising cleanly from a hairline horizon.",
            "Eclipse: Both fours emerge from behind the eclipsed sun while copy rides the orbital arc.",
            "Sundial: The gnomon and its shadow rotate together from the exact same brass rivet.",
            "Solar Flare: Layered light slices with a gentle living shimmer.",
            "Uncharted Orbit: A drifting 404 meteor with copy distributed along elliptical orbits.",
            "Astrolabe: A precision alidade paired with playful corner-toss entrances.",
          ],
        },
        {
          id: "unified-tokens",
          heading: "Six Compositions, One Unified Token System",
          paragraphs: [
            "Every scene draws from shared CSS variables so glow intensity, contrast, and balance remain consistent across Daylight and Dusk modes as well as Arabic and English.",
          ],
          code: {
            label: "globals.css — solar tokens",
            content: `--nf-accent: #dc6b41;
--nf-accent-deep: #ba4f2c;
--nf-orbit: rgba(244, 199, 161, 0.28);
--nf-glow-core: rgba(244, 199, 161, 0.34);`,
          },
          quote:
            "Real visual identity does not stop at the hero section—it lives in errors, loading states, and quiet transitions.",
        },
        {
          id: "perf-mode-lesson",
          heading: "A Real Lesson From Performance Mode",
          paragraphs: [
            "Every entrance is authored in pure CSS using compositor-friendly transforms and opacity. During testing, though, the breathing orbital loader looked completely frozen whenever performance mode (`html[data-perf=\"minimal\"]`) was active.",
            "The culprit was a global wildcard setting `animation-duration: 0.001ms !important`. Rather than disabling performance mode, we explicitly carved out functional loading indicators so users always know work is in progress.",
          ],
          callout: {
            label: "Engineering Takeaway",
            text: "Separate decorative motion (safe to disable globally) from functional motion that communicates active loading, progress, or signal transmission.",
          },
        },
      ],
    },
  },
  {
    slug: "arabic-typography",
    index: "03",
    category: "engineering",
    publishedAt: "2026-12-21",
    ar: {
      title: "هندسة الخط العربي في واجهات الويب الثنائية اللغة",
      excerpt:
        "دروس عملية من بناء موقع يجمع بين خط ثمانية العربي وCormorant Garamond الإنجليزي، مع حل مشاكل RTL والـ BiDi في الأرقام والبريد الإلكتروني.",
      categoryLabel: "الهندسة والخطوط",
      readTime: "4 دقائق قراءة",
      sections: [
        {
          id: "font-metrics",
          heading: "لماذا تختلف قياسات الخط العربي عن اللاتيني؟",
          paragraphs: [
            "الخط العربي يحمل حروفاً صاعدة وهابطة ونقاطاً وحركات تجعل ارتفاع الصندوق الرأسي (line-box) مختلفاً تماماً عن الخطوط اللاتينية. لو استخدمت نفس `clip-path` أو المحاذاة الرأسية بين اللغتين، قد ترى عنصراً ممتازاً في العربية ومقصوصاً في الإنجليزية.",
            "في مشهد Solar Flare لاحظنا أن رقم 404 يبدو أعلى بكثير ومقصوصاً في الإنجليزية بسبب فراغ خط Cormorant Garamond العلوي مقارنةً بخط Thmanyah Serif Display. الحل الحاسم كان تثبيت الأرقام الضخمة على خط عرض موحّد حتى تتطابق النتيجة بالبكسل في اللغتين.",
          ],
          callout: {
            label: "مبدأ بسيط",
            text: "الأرقام الهندسية الضخمة في الشعارات أو مشاهد 404 يجب أن تتبع مقياس خط واحد في كل اللغات، بدل أن ترث ارتفاع سطر متغيّر مع كل لغة.",
          },
        },
        {
          id: "bidi-trap",
          heading: "فخّ الـ BiDi داخل النصوص العربية",
          paragraphs: [
            "من أكثر الأخطاء الخفية في المواقع العربية ظهور الرقم المرجعي مثل `#SHM-MXXUF0MW` معكوساً كـ `SHM-MXXUF0MW#`، أو تبعثر البريد الإلكتروني داخل جملة عربية. لاحظنا ذلك في بطاقة تأكيد نموذج الدعم وأعدنا تصميمها كجدول `<dl>` منظم.",
            "الحل العملي ثابت وسهل التطبيق في كل مكان:",
          ],
          points: [
            "اعزل كل رقم تذكرة أو بريد إلكتروني أو بصمة SHA-256 داخل عنصر يحمل `dir=\"ltr\"`.",
            "أعطِ حقول إدخال البريد `dir=\"ltr\"` و`inputMode=\"email\"` و`autoComplete=\"email\"`.",
            "استخدم خصائص CSS المنطقية (`ps-`, `pe-`, `border-s`, `text-start`) بدل `left` و`right`.",
          ],
          code: {
            label: "SupportForm.tsx — BiDi-safe receipt",
            content: `<dd dir="ltr" className="font-mono font-semibold text-terracotta">
  #{ticketId}
</dd>`,
          },
          quote:
            "التفاصيل الصغيرة مثل اتجاه علامة # أمام رقم التذكرة هي ما يصنع الفارق بين موقع مترجم وموقع عربي أصيل.",
        },
        {
          id: "self-hosted-fonts",
          heading: "استضافة محلية للخطوط وحماية حقول البريد",
          paragraphs: [
            "نستضيف أوزان عائلة ثمانية (Thmanyah) محلياً بصيغة `woff2` داخل المستودع لتفادي الاعتماد على خوادم خارجية ولضمان سرعة العرض واستقراره.",
            "وحتى في أبسط تفاصيل التحقق من البريد الإلكتروني، اكتشفنا أن خوارزمية المسافة الضبابية قد تعطي اقتراحاً خاطئاً لبريد حقيقي مثل `mail.com` (المسافة بينه وبين `gmail.com` تساوي `1`!)، فأضفنا قائمة استثناء صريحة لمزودي البريد الحقيقيين وغطيناها باختبارات آلية عبر `node:test`.",
          ],
        },
      ],
    },
    en: {
      title: "Engineering Arabic Typography for Bilingual Web Interfaces",
      excerpt:
        "Practical lessons from pairing Thmanyah Arabic type with Cormorant Garamond—and fixing subtle RTL, font-metric, and BiDi pitfalls.",
      categoryLabel: "Engineering & Type",
      readTime: "4 min read",
      sections: [
        {
          id: "font-metrics",
          heading: "Why Arabic and Latin Line Boxes Never Match Automatically",
          paragraphs: [
            "Arabic display typefaces carry tall ascenders, descenders, and diacritics whose vertical metrics differ substantially from Latin serifs. Sharing raw clip-paths or vertical offsets across languages often yields crisp Arabic and awkwardly clipped English.",
            "In our Solar Flare 404 scene, Cormorant Garamond carried extra top padding inside its line box compared to Thmanyah Serif Display, clipping the 404 numerals only in English. Locking display numerals to one shared metric immediately aligned both languages pixel-for-pixel.",
          ],
          callout: {
            label: "Design Principle",
            text: "Hero numerals inside geometric illustrations or 404 compositions should use one locked font metric across every locale instead of inheriting shifting language defaults.",
          },
        },
        {
          id: "bidi-trap",
          heading: "The Quiet BiDi Trap Inside RTL Copy",
          paragraphs: [
            "One of the most common bugs in bilingual interfaces is reversed punctuation on identifiers: `#SHM-MXXUF0MW` silently renders as `SHM-MXXUF0MW#` inside an RTL paragraph. We caught this on our support receipt card and redesigned it as a clean two-column `<dl>` layout.",
            "Three simple habits prevent almost every BiDi glitch:",
          ],
          points: [
            "Wrap ticket IDs, email addresses, versions, and SHA-256 hashes in `dir=\"ltr\"`.",
            "Set `dir=\"ltr\"`, `inputMode=\"email\"`, and `autoComplete=\"email\"` on email inputs.",
            "Prefer CSS logical properties (`ps-`, `pe-`, `border-s`, `text-start`) over physical left/right.",
          ],
          code: {
            label: "SupportForm.tsx — BiDi-safe receipt",
            content: `<dd dir="ltr" className="font-mono font-semibold text-terracotta">
  #{ticketId}
</dd>`,
          },
          quote:
            "Details as small as which side of a ticket ID holds the # mark separate a translated site from a genuinely bilingual one.",
        },
        {
          id: "self-hosted-fonts",
          heading: "Self-Hosted Fonts and Practical Attention to Detail",
          paragraphs: [
            "We self-host all Thmanyah `woff2` weights inside the repository for instant paints and predictable rendering without relying on third-party font CDNs.",
            "Even inside email validation, we caught a subtle real-world collision: Damerau-Levenshtein distance between `mail.com` and `gmail.com` is `1`. Guarding known legitimate providers—and locking that down with `node:test`—prevents frustrating false-positive suggestions.",
          ],
        },
      ],
    },
  },
];

export function getNoteBySlug(slug: string): StudioNote | undefined {
  return STUDIO_NOTES.find((note) => note.slug === slug);
}
