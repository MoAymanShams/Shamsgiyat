import { collection, config, fields } from "@keystatic/core";

const sectionSchema = fields.object(
  {
    id: fields.text({
      label: "Section Anchor ID",
      validation: { isRequired: true },
    }),
    heading: fields.text({
      label: "Heading",
      validation: { isRequired: true },
    }),
    paragraphs: fields.array(
      fields.text({ label: "Paragraph", multiline: true }),
      {
        label: "Paragraphs",
        itemLabel: (props) => props.value.slice(0, 48) || "Paragraph",
      }
    ),
    points: fields.array(
      fields.text({ label: "Bullet Point", multiline: true }),
      {
        label: "Bullet Points (optional)",
        itemLabel: (props) => props.value.slice(0, 48) || "Point",
      }
    ),
    quote: fields.text({
      label: "Pull Quote (optional)",
      multiline: true,
    }),
    callout: fields.object(
      {
        label: fields.text({ label: "Callout Label" }),
        text: fields.text({ label: "Callout Text", multiline: true }),
      },
      { label: "Callout Box (optional)" }
    ),
    code: fields.object(
      {
        label: fields.text({ label: "Code Label" }),
        content: fields.text({ label: "Code Snippet", multiline: true }),
      },
      { label: "Code Block (optional)" }
    ),
  },
  { label: "Section" }
);

const localizedNoteSchema = (label: string) =>
  fields.object(
    {
      title: fields.text({
        label: "Title",
        validation: { isRequired: true },
      }),
      excerpt: fields.text({
        label: "Excerpt / Summary",
        multiline: true,
        validation: { isRequired: true },
      }),
      categoryLabel: fields.text({
        label: "Category Display Label",
        validation: { isRequired: true },
      }),
      readTime: fields.text({
        label: "Read Time Label",
        validation: { isRequired: true },
      }),
      sections: fields.array(sectionSchema, {
        label: "Article Sections",
        itemLabel: (props) => props.fields.heading.value || "Section",
      }),
    },
    { label }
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
      name: "Shamsgiyat Notes",
    },
  },
  collections: {
    notes: collection({
      label: "Studio Notes",
      slugField: "slug",
      path: "content/notes/*",
      format: { data: "json" },
      schema: {
        slug: fields.slug({
          name: {
            label: "URL Slug (e.g. offline-first)",
            validation: { isRequired: true },
          },
        }),
        index: fields.text({
          label: "Display Index (e.g. 04)",
          defaultValue: "04",
          validation: { isRequired: true },
        }),
        category: fields.select({
          label: "Category",
          options: [
            { label: "Privacy", value: "privacy" },
            { label: "Design", value: "design" },
            { label: "Engineering", value: "engineering" },
          ],
          defaultValue: "engineering",
        }),
        publishedAt: fields.text({
          label: "Published Date (YYYY-MM-DD)",
          validation: { isRequired: true },
        }),
        ar: localizedNoteSchema("Arabic (العربية)"),
        en: localizedNoteSchema("English"),
      },
    }),
  },
});
