export interface HonestPair {
  match: string;
  replace: string;
}

export const HONEST_COPY: Record<"ar" | "en", HonestPair[]> = {
  ar: [
    // Hero
    {
      match: "استوديو برمجيات مستقل · إصدار عالمي",
      replace: "شخص واحد + لابتوب + عناد هندسي",
    },
    {
      match: "الإصدار الرابع — أدوات رقمية وتطبيقات أصلية",
      replace: "المحاولة رقم 14 — وملف اسمه final_final_v2",
    },
    {
      match: "برمجيات صُممت تحت",
      replace: "برامج متحمّصة مباشرة تحت",
    },
    {
      match: "الشمس الرقمية.",
      replace: "الشمس الحقيقية.",
    },
    {
      match:
        "تبني الشمس للبرمجيات تطبيقات دقيقة لسطح المكتب والويب والمطورين — تمزج بين الهندسة الحديثة والدفء المعماري الهادئ.",
      replace:
        "تحفة هندسية نادرة لن ترى مثلها في هذا الكوكب ولا في المجرات المجاورة — برمجيات تنحني لها السيرفرات وتصمت أمامها الشاشات احتراماً.",
    },
    {
      match: "استعرض التطبيقات",
      replace: "اتفرّج وادعي لنا",
    },
    {
      match: "رؤية الاستوديو",
      replace: "ليه بنعمل كده أصلاً؟",
    },
    {
      match: "04 تطبيقات رئيسية",
      replace: "04 تطبيقات (وكفاية عليهم السهر ده)",
    },
    {
      match: "أندرويد · ويندوز",
      replace: "اللي اشتغل معانا من أول مرة",
    },
    {
      match: "محلي وسريع بالكامل",
      replace: "محلي ومجاني عشان مفيش ميزانية سيرفرات أساساً",
    },
    {
      match: "مرر للاستكشاف ↓",
      replace: "كمّل لو عندك فضول ↓",
    },

    // 01 / Software Catalog
    {
      match: "01 / كتالوج البرمجيات",
      replace: "01 / اللي سهرنا عليه",
    },
    {
      match: "أدوات صُنعت",
      replace: "تطبيقات صُنعت بعد",
    },
    {
      match: "للحِرفة الحديثة.",
      replace: "300 كوب شاي.",
    },
    {
      match: "معاينة وتحميل",
      replace: "جرّب وحمّل (ببلاش)",
    },
    {
      match: "صفحة البرنامج",
      replace: "القصة الكاملة",
    },

    // 02 / About Studio & Astrolabe
    {
      match: "شكل 02 — الأسطرلاب الشمسي",
      replace: "شكل 02 — حاجة بتلف عشان شكلها شيك",
    },
    {
      match: "اسحب للتدوير · 3D",
      replace: "العب بيها براحتك",
    },
    {
      match: "02 / عن الاستوديو",
      replace: "02 / الحقيقة المُرّة",
    },
    {
      match: "التكنولوجيا يجب أن تكون",
      replace: "التطبيقات المفروض",
    },
    {
      match: "خالدة،",
      replace: "ما تزعجكش،",
    },
    {
      match: "لا مؤقتة.",
      replace: "كل يوم.",
    },
    {
      match: "أداء بمستوى التطبيقات الأصلية",
      replace: "بنكره اللاج أكتر منك",
    },
    {
      match:
        "كل أداة في الشمس للبرمجيات مهندسة لاستجابة فورية، استهلاك ذاكرة منخفض، وعمل موثوق بدون إنترنت.",
      replace:
        "كل أداة بنختبرها على أضعف جهاز عندنا عشان لو اشتغلت عليه، هتطير عندك.",
    },
    {
      match: "وضوح تحريري راقٍ",
      replace: "ما نعرفش نعمل داشبورد معقدة",
    },
    {
      match:
        "نبتعد عن الزحام البصري. واجهات تتنفس مثل الكتب المطبوعة مع خطوط متوازنة وتباين مريح للعين.",
      replace:
        "شيلنا كل الأزرار اللي ملهاش لازمة عشان نريح عينك ونريح دماغنا.",
    },
    {
      match: "احترام كامل للخصوصية",
      replace: "مش فاضيين نتجسس عليك",
    },
    {
      match: "ملفاتك وأكوادك تبقى على جهازك. بدون حسابات إجبارية، بدون تتبع خفي، وبدون قيود.",
      replace: "كله سيديهات عندك، لأن معندناش خزنة أصلاً.",
    },
    // Craft stats bar
    {
      match: "تطبيقات متاحة (أندرويد · ويندوز)",
      replace: "تطبيقات كده على قد الإيد",
    },
    {
      match: "تخزين محلي بدون أي تتبع",
      replace: "كله سيديهات عندك، لأن معندناش خزنة",
    },
    {
      match: "60 إطاراً/ث",
      replace: "60 فريم",
    },
    {
      match: "أداء رسومي مسرّع بالعتاد",
      replace: "حاجة كده من اللي قلبك يحبها",
    },
    {
      match: "مصرية 100%",
      replace: "مليون ف المائة",
    },
    {
      match: "استوديو مستقل · غير تابع لأي جهة خارجية",
      replace: "أنا ابن مصر",
    },

    // 03 / Footer
    {
      match: "03 / تواصل معنا والتوزيع",
      replace: "03 / آخر الصفحة (أخيراً)",
    },
    {
      match: "مبني للمبدعين الذين يقدّرون",
      replace: "مبني للناس اللي زهقت من",
    },
    {
      match: "الإتقان والسرعة.",
      replace: "النوافذ المنبثقة.",
    },
    {
      match:
        "كل إصدار موقّع رقمياً ومُتحقق منه ومُوزع مباشرة من الشمس للبرمجيات دون وسطاء.",
      replace:
        "كل إصدار من غير وسطاء ولا إعلانات ولا «اشترك في النشرة البريدية».",
    },
    {
      match: "مصرية 100% · مستقلة",
      replace: "مصرية 100% · وبلا مستثمرين",
    },
    {
      match: "© 2026 الشمس للبرمجيات. جميع الحقوق محفوظة.",
      replace: "© 2026 الشمس للبرمجيات. كفاية كده وروح افتح التطبيقات.",
    },
  ],
  en: [
    // Hero
    {
      match: "Independent Software House · Worldwide Edition",
      replace: "One Developer · Zero Investors · Lots of Tea",
    },
    {
      match: "Vol. IV — Digital Instruments & Native Applications",
      replace: "Attempt #14 — Living inside final_final_v2",
    },
    {
      match: "Software crafted under",
      replace: "Late-night code fueled by",
    },
    {
      match: "the digital sun.",
      replace: "tea and questionable sleep.",
    },
    {
      match:
        "Shamsgiyat builds precision desktop, web, and developer applications—uniting modern engineering with calm, architectural warmth.",
      replace:
        "We build calm apps because we got tired of loud software asking for a subscription every 5 minutes.",
    },
    {
      match: "Browse Applications",
      replace: "Go look at the apps",
    },
    {
      match: "Studio Manifesto",
      replace: "Why we even do this",
    },
    {
      match: "04 Flagship Apps",
      replace: "04 Apps (enough sleep lost)",
    },
    {
      match: "Android · Windows",
      replace: "Whatever compiled first",
    },
    {
      match: "Local-First & Fast",
      replace: "Mostly zero server bill",
    },
    {
      match: "Scroll to explore ↓",
      replace: "Keep scrolling if you're bored ↓",
    },

    // 01 / Software Catalog
    {
      match: "01 / Software Catalog",
      replace: "01 / Stuff We Stayed Up For",
    },
    {
      match: "Instruments for",
      replace: "Tools forged in",
    },
    {
      match: "modern craft.",
      replace: "300 cups of tea.",
    },
    {
      match: "Inspect & Get",
      replace: "Peek & Grab (It's Free)",
    },
    {
      match: "Full Page",
      replace: "The Whole Story",
    },

    // 02 / About Studio & Astrolabe
    {
      match: "FIG. 02 — SOLAR ASTROLABE",
      replace: "FIG. 02 — SHINY SPINNING THING",
    },
    {
      match: "DRAG TO ORBIT · 3D",
      replace: "Go ahead, spin it",
    },
    {
      match: "02 / About Studio",
      replace: "02 / The Actual Story",
    },
    {
      match: "Technology should feel",
      replace: "Software should just",
    },
    {
      match: "timeless,",
      replace: "stay quiet,",
    },
    {
      match: "not disposable.",
      replace: "and work.",
    },
    {
      match: "Native-Grade Performance",
      replace: "We Hate Lag More Than You",
    },
    {
      match:
        "Every Shamsgiyat instrument is engineered for sub-frame responsiveness, minimal memory footprint, and offline reliability.",
      replace:
        "We test on our oldest machine—if it runs there, it'll fly on yours.",
    },
    {
      match: "Editorial Clarity",
      replace: "Zero Bloated Dashboards",
    },
    {
      match:
        "We reject noisy chrome and bloated dashboards. Interfaces breathe like printed monographs with intentional typography and warm contrast.",
      replace:
        "We deleted every unnecessary button to protect your eyes and our sanity.",
    },
    {
      match: "Zero-Telemetry Respect",
      replace: "Too Busy To Spy On You",
    },
    {
      match:
        "Your documents, shaders, and workflows stay on your machine. No forced accounts, no hidden trackers, no dark patterns.",
      replace:
        "Your files stay local because nobody wants to pay to store them.",
    },

    // 03 / Footer
    {
      match: "03 / Contact & Distribution",
      replace: "03 / Bottom Of The Page",
    },
    {
      match: "Built for creators who value",
      replace: "Built for people tired of",
    },
    {
      match: "craft & speed.",
      replace: "annoying pop-ups.",
    },
    {
      match:
        "Every release is signed, checksum-verified, and distributed directly from Shamsgiyat without intermediaries.",
      replace:
        "Direct downloads, zero ads, and no “Subscribe to our newsletter!” banner.",
    },
    {
      match: "100% Egyptian · Independent",
      replace: "100% Egyptian · Zero Investors",
    },
    {
      match: "© 2026 Shamsgiyat. All rights reserved.",
      replace: "© 2026 Shamsgiyat. Enough reading—go try an app.",
    },
  ],
};
