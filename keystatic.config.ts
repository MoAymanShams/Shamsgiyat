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
      name: "الشمس للبرمجيات · Notes",
    },
  },
  collections: {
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
