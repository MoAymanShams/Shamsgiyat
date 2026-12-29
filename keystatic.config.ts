import { collection, config, fields } from "@keystatic/core";

const sectionSchema = fields.object(
  {
    id: fields.text({
      label: "معرّف القسم (Anchor ID)",
      description: "معرّف إنجليزي قصير للرابط الداخلي مثل: speed-without-network",
      validation: { isRequired: true },
    }),
    heading: fields.text({
      label: "العنوان الفرعي",
      validation: { isRequired: true },
    }),
    paragraphs: fields.array(
      fields.text({ label: "فقرة", multiline: true }),
      {
        label: "الفقرات",
        description: "أضف فقرات النص الأساسية لهذا القسم.",
        itemLabel: (props) => props.value.slice(0, 52) || "فقرة جديدة",
      }
    ),
    points: fields.array(
      fields.text({ label: "نقطة", multiline: true }),
      {
        label: "نقاط توضيحية (اختياري)",
        itemLabel: (props) => props.value.slice(0, 52) || "نقطة جديدة",
      }
    ),
    quote: fields.text({
      label: "اقتباس مميز (اختياري)",
      multiline: true,
    }),
    callout: fields.object(
      {
        label: fields.text({ label: "عنوان الملاحظة" }),
        text: fields.text({ label: "نص الملاحظة", multiline: true }),
      },
      { label: "مربع ملاحظة بارز (اختياري)" }
    ),
    code: fields.object(
      {
        label: fields.text({ label: "عنوان مقطع الكود" }),
        content: fields.text({ label: "الكود", multiline: true }),
      },
      { label: "مقطع كود (اختياري)" }
    ),
  },
  { label: "قسم داخل المقال" }
);

const localizedNoteSchema = (label: string, hint: string) =>
  fields.object(
    {
      title: fields.text({
        label: "عنوان المقال",
        validation: { isRequired: true },
      }),
      excerpt: fields.text({
        label: "ملخص قصير (يظهر في البطاقات وجوجل)",
        multiline: true,
        validation: { isRequired: true },
      }),
      categoryLabel: fields.text({
        label: "اسم التصنيف الظاهر",
        description: "مثال: الخصوصية والهندسة أو Privacy & Engineering",
        validation: { isRequired: true },
      }),
      readTime: fields.text({
        label: "وقت القراءة",
        description: "مثال: 4 دقائق قراءة أو 4 min read",
        validation: { isRequired: true },
      }),
      sections: fields.array(sectionSchema, {
        label: "أقسام المقال",
        itemLabel: (props) => props.fields.heading.value || "قسم جديد",
      }),
    },
    { label, description: hint }
  );

const isProd = process.env.NODE_ENV === "production";

export default config({
  storage: isProd
    ? {
        kind: "github",
        repo: "MoAymanShams/Shamsgiyat",
      }
    : {
        kind: "local",
      },
  ui: {
    brand: {
      name: "الشمس للبرمجيات · Studio CMS",
    },
  },
  collections: {
    apps: collection({
      label: "التطبيقات والإصدارات (Apps)",
      slugField: "id",
      path: "content/apps/*",
      format: { data: "json" },
      schema: {
        id: fields.slug({
          name: {
            label: "معرّف التطبيق (App ID)",
            description:
              "يجب أن يطابق معرّف التطبيق في الكود: watazawwadu · shams-radio · khayal · baseera",
            validation: { isRequired: true },
          },
        }),
        version: fields.text({
          label: "رقم الإصدار الحالي",
          description: "مثال: v1.6.0",
          validation: { isRequired: true },
        }),
        releaseDate: fields.date({
          label: "تاريخ الإصدار",
          defaultValue: { kind: "today" },
          validation: { isRequired: true },
        }),
        size: fields.text({
          label: "حجم الحزمة",
          description: "مثال: 24 MB أو 110 MB",
          validation: { isRequired: true },
        }),
        downloads: fields.array(
          fields.object(
            {
              platform: fields.select({
                label: "المنصة",
                options: [
                  { label: "أندرويد (Android)", value: "Android" },
                  { label: "ويندوز (Windows)", value: "Windows" },
                  { label: "ماك (macOS)", value: "macOS" },
                  { label: "لينكس (Linux)", value: "Linux" },
                  { label: "ويب (Web)", value: "Web" },
                  { label: "طرفية (CLI)", value: "CLI" },
                ],
                defaultValue: "Android",
              }),
              label: fields.text({
                label: "تسمية زر التحميل (بالإنجليزية)",
                description: "مثال: Windows Installer (.exe) أو Android APK (.apk)",
                validation: { isRequired: true },
              }),
              filename: fields.text({
                label: "اسم الملف",
                description: "مثال: Khayal-3.0.0-win-x64.exe",
                validation: { isRequired: true },
              }),
              url: fields.text({
                label: "رابط التحميل المباشر",
                validation: { isRequired: true },
              }),
              sha256: fields.text({
                label: "بصمة SHA-256 (اختياري)",
                description: "64 حرفاً ست عشرياً (0-9, a-f) — تغذّي صفحة /verify تلقائياً.",
                validation: {
                  pattern: {
                    regex: /^([a-fA-F0-9]{64})?$/,
                    message: "يجب أن تكون بصمة SHA-256 مكونة من 64 حرفاً ست عشرياً أو تُترك فارغة.",
                  },
                },
              }),
            },
            { label: "حزمة تحميل" }
          ),
          {
            label: "روابط التحميل وبصمات SHA-256",
            itemLabel: (props) =>
              `${props.fields.platform.value} — ${props.fields.filename.value || "حزمة جديدة"}`,
          }
        ),
        changelog: fields.array(
          fields.object(
            {
              version: fields.text({
                label: "الإصدار",
                description: "مثال: v1.6.0",
                validation: { isRequired: true },
              }),
              date: fields.date({
                label: "تاريخ الإصدار",
                defaultValue: { kind: "today" },
                validation: { isRequired: true },
              }),
              notesAr: fields.text({
                label: "ملاحظات التحديث (العربية)",
                multiline: true,
                validation: { isRequired: true },
              }),
              notesEn: fields.text({
                label: "Release Notes (English)",
                multiline: true,
                validation: { isRequired: true },
              }),
            },
            { label: "سجل إصدار" }
          ),
          {
            label: "سجل التغييرات (Changelog)",
            description: "صف واحد موحّد يغذّي النسختين العربية والإنجليزية معاً.",
            itemLabel: (props) =>
              `${props.fields.version.value || "إصدار"} — ${props.fields.date.value || ""}`,
          }
        ),
      },
    }),
    notes: collection({
      label: "الملاحظات والمقالات (Notes)",
      slugField: "slug",
      path: "content/notes/*",
      format: { data: "json" },
      schema: {
        slug: fields.slug({
          name: {
            label: "الرابط المختصر (URL Slug)",
            description: "حروف إنجليزية صغيرة وشرطات فقط، مثل: offline-first",
            validation: { isRequired: true },
          },
        }),
        index: fields.text({
          label: "رقم الترتيب",
          description: "مثال: 01 أو 02 أو 04",
          defaultValue: "04",
          validation: { isRequired: true },
        }),
        category: fields.select({
          label: "التصنيف الرئيسي",
          options: [
            { label: "الخصوصية (Privacy)", value: "privacy" },
            { label: "التصميم (Design)", value: "design" },
            { label: "الهندسة (Engineering)", value: "engineering" },
          ],
          defaultValue: "engineering",
        }),
        publishedAt: fields.date({
          label: "تاريخ النشر",
          defaultValue: { kind: "today" },
          validation: { isRequired: true },
        }),
        draft: fields.checkbox({
          label: "مسودة (Draft)",
          description: "عند التفعيل، يُحفظ المقال دون أن يظهر للزوار على الموقع.",
          defaultValue: false,
        }),
        featured: fields.checkbox({
          label: "مقال مميز (Featured)",
          description: "عند التفعيل، يظهر المقال في البطاقة الكبيرة أعلى صفحة الملاحظات.",
          defaultValue: false,
        }),
        ar: localizedNoteSchema(
          "النسخة العربية",
          "العنوان والملخص والأقسام التي تظهر للزوار في /ar/notes."
        ),
        en: localizedNoteSchema(
          "English Version",
          "Title, excerpt, and sections displayed to visitors on /en/notes."
        ),
      },
    }),
  },
});
