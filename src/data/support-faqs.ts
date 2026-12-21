export interface SupportFaqItem {
  id: string;
  appId: string;
  q: string;
  a: string;
}

export const SUPPORT_FAQS: { ar: SupportFaqItem[]; en: SupportFaqItem[] } = {
  ar: [
    {
      id: "watazawwadu-offline",
      appId: "watazawwadu",
      q: "هل يعمل تطبيق وتزودوا بدون اتصال بالإنترنت؟",
      a: "نعم، المصحف الشريف والأذكار والمسبحة ومواقيت الصلاة تعمل بالكامل بدون إنترنت، ويمكنك تحميل التلاوات الصوتية للاستماع أوفلاين.",
    },
    {
      id: "watazawwadu-khatmah",
      appId: "watazawwadu",
      q: "كيف تعمل الختمة الجماعية والصمت التلقائي أثناء الصلاة؟",
      a: "يمكنك إنشاء ختمة من 30 جزءاً ومشاركتها، كما يتيح التطبيق تفعيل كتم الصوت التلقائي أثناء أوقات الصلاة على أندرويد 8.0 فأحدث.",
    },
    {
      id: "khayal-tablets",
      appId: "khayal",
      q: "هل يدعم تطبيق خيال أقلام الرسم (Wacom / Huion) على ويندوز؟",
      a: "نعم، يدعم خيال حساسية الضغط والميل عبر Windows Ink وأغلب أقلام الرسم الاحترافية على ويندوز 10 و 11.",
    },
    {
      id: "khayal-requirements",
      appId: "khayal",
      q: "ما هي متطلبات تشغيل تطبيق خيال على ويندوز؟",
      a: "يعمل خيال على نظام ويندوز 10 أو 11 (64-بت) مع كارت شاشة يدعم DirectX 12 لتشغيل محرك الرسم بسلاسة.",
    },
    {
      id: "baseera-progress",
      appId: "baseera",
      q: "كيف أتابع تقدم طفلي في تطبيق بصيرة؟",
      a: "يحتفظ التطبيق بسجل القراءة والتمارين محلياً على الجهاز داخل لوحة الأهل والمختصين بدون الحاجة لإنشاء حساب.",
    },
    {
      id: "baseera-devices",
      appId: "baseera",
      q: "هل يعمل تطبيق بصيرة على الهواتف والأجهزة اللوحية؟",
      a: "نعم، بصيرة مصمم للعمل على الهواتف والأجهزة اللوحية بنظام أندرويد 8.0 فأحدث مع واجهة مريحة للأطفال.",
    },
    {
      id: "shams-radio-custom",
      appId: "shams-radio",
      q: "كيف أضيف رابط محطة إذاعية مخصصة في راديو شمس؟",
      a: "من قائمة المحطات اختر (إضافة رابط بث)، ثم الصق رابط البث المباشر (MP3/AAC) وسيُحفظ في مفضلتك على أندرويد وويندوز.",
    },
    {
      id: "shams-radio-sync",
      appId: "shams-radio",
      q: "هل تتزامن المحطات المفضلة بين أندرويد وويندوز؟",
      a: "يمكنك تصدير واستيراد قائمة المحطات المخصصة بسهولة، ويعمل التطبيق محلياً بدون إجبارك على تسجيل حساب سحابي.",
    },
    {
      id: "general-verify",
      appId: "general",
      q: "كيف أتحقق من سلامة ملفات التحميل لتطبيقات الشمس؟",
      a: "جميع الإصدارات الرسمية موقّعة ومرفقة ببصمة التحقق (SHA-256) في صفحة التحقق (/verify) لضمان عدم تعديل الملف.",
    },
    {
      id: "general-privacy",
      appId: "general",
      q: "هل تجمع تطبيقات الشمس بياناتي الشخصية أو تتبع استخدامي؟",
      a: "لا؛ نبني تطبيقاتنا بمبدأ الخصوصية أولاً والعمل بدون إنترنت، ولا نجمع بيانات استخدام شخصية أو نعرض إعلانات.",
    },
  ],
  en: [
    {
      id: "watazawwadu-offline",
      appId: "watazawwadu",
      q: "Does Watazawwadu work completely offline?",
      a: "Yes. The Uthmani Mushaf, Adhkar, Tasbih, and prayer times work 100% offline, and audio recitations can be cached locally.",
    },
    {
      id: "watazawwadu-khatmah",
      appId: "watazawwadu",
      q: "How do group Khatmahs and smart auto-silence work?",
      a: "You can organize 30-Juz group Khatmahs and enable automatic ringer silencing during prayer times on Android 8.0+.",
    },
    {
      id: "khayal-tablets",
      appId: "khayal",
      q: "Does Khayal support drawing tablets (Wacom / Huion) on Windows?",
      a: "Yes. Khayal supports full pressure and tilt sensitivity via Windows Ink on Windows 10 and 11.",
    },
    {
      id: "khayal-requirements",
      appId: "khayal",
      q: "What are the system requirements for Khayal?",
      a: "Khayal requires Windows 10 or 11 (64-bit) with a DirectX 12 capable GPU for smooth hardware-accelerated rendering.",
    },
    {
      id: "baseera-progress",
      appId: "baseera",
      q: "How is a child's progress stored in Baseera?",
      a: "All reading sessions and syllable progress are stored locally on the Android device with zero cloud accounts required.",
    },
    {
      id: "baseera-devices",
      appId: "baseera",
      q: "Is Baseera optimized for both phones and tablets?",
      a: "Yes. Baseera runs on Android 8.0+ and adapts cleanly to both smartphones and tablets.",
    },
    {
      id: "shams-radio-custom",
      appId: "shams-radio",
      q: "Can I add custom stream URLs to Shams Radio?",
      a: "Yes. Open the Stations menu, choose Add Stream URL, and paste any valid MP3/AAC stream link on Android or Windows.",
    },
    {
      id: "shams-radio-sync",
      appId: "shams-radio",
      q: "Do I need an account to use Shams Radio on Android and Windows?",
      a: "No account is required. Your stations and preferences stay local on your device.",
    },
    {
      id: "general-verify",
      appId: "general",
      q: "How can I verify the integrity of downloaded installers?",
      a: "Every official release includes a SHA-256 checksum that you can verify directly on our Verify page (/verify).",
    },
    {
      id: "general-privacy",
      appId: "general",
      q: "Do Shamsgiyat apps collect personal data or show ads?",
      a: "No. Our applications are built offline-first and privacy-first with zero ads and zero personal tracking.",
    },
  ],
};
