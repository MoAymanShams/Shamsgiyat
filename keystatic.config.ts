import { createElement } from "react";
import { collection, config, fields } from "@keystatic/core";

function ShamsBrandMark() {
  return createElement(
    "svg",
    {
      width: 24,
      height: 24,
      viewBox: "0 0 24 24",
      fill: "none",
      "aria-hidden": true,
    },
    createElement("circle", {
      cx: 12,
      cy: 12,
      r: 11,
      fill: "#FAF0DC",
      stroke: "#DC6B41",
      strokeWidth: 1.5,
    }),
    createElement("circle", { cx: 12, cy: 11.5, r: 5.5, fill: "#DC6B41" }),
    createElement("path", {
      d: "M3 16.5C6 15.2 18 15.2 21 16.5V20C18.8 22 15.6 23 12 23C8.4 23 5.2 22 3 20V16.5Z",
      fill: "#6E2E1D",
    })
  );
}

const sectionSchema = fields.object(
  {
    id: fields.text({
      label: "Section Anchor ID",
      description: "Short lowercase ID for in-page links, e.g. speed-without-network.",
      validation: { isRequired: true },
    }),
    heading: fields.text({
      label: "Subheading",
      description: "Heading displayed at the top of this article section.",
      validation: { isRequired: true },
    }),
    paragraphs: fields.array(
      fields.text({ label: "Paragraph", multiline: true }),
      {
        label: "Paragraphs",
        description: "Primary body paragraphs for this section.",
        itemLabel: (props) => props.value.slice(0, 52) || "New paragraph",
      }
    ),
    points: fields.array(
      fields.text({ label: "Point", multiline: true }),
      {
        label: "Bullet Points (Optional)",
        description: "Displayed as a structured list beneath the paragraphs.",
        itemLabel: (props) => props.value.slice(0, 52) || "New point",
      }
    ),
    quote: fields.text({
      label: "Pull Quote (Optional)",
      description: "Highlighted editorial quote rendered with a side border.",
      multiline: true,
    }),
    callout: fields.object(
      {
        label: fields.text({
          label: "Callout Title",
          description: "Example: Engineering Note or Important.",
        }),
        text: fields.text({
          label: "Callout Body",
          description: "Content shown inside the highlighted callout box.",
          multiline: true,
        }),
      },
      {
        label: "Callout Box (Optional)",
        description: "Subtle tinted box to highlight a key takeaway or warning.",
      }
    ),
    code: fields.object(
      {
        label: fields.text({
          label: "Snippet Label",
          description: "Example: terminal, PowerShell, or example.ts.",
        }),
        content: fields.text({
          label: "Code Content",
          description: "Rendered in monospace left-to-right.",
          multiline: true,
        }),
      },
      {
        label: "Code Snippet (Optional)",
        description: "Add a terminal command or formatted code example.",
      }
    ),
  },
  { label: "Article Section" }
);

const localizedNoteSchema = (label: string, hint: string) =>
  fields.object(
    {
      title: fields.text({
        label: "Article Title",
        description: "Main title shown on cards and at the top of the article page.",
        validation: { isRequired: true },
      }),
      excerpt: fields.text({
        label: "Excerpt",
        description: "One or two sentences shown on cards and search results.",
        multiline: true,
        validation: { isRequired: true },
      }),
      categoryLabel: fields.text({
        label: "Display Category Label",
        description: "Shown as the eyebrow badge, e.g. Privacy & Engineering.",
        validation: { isRequired: true },
      }),
      readTime: fields.text({
        label: "Read Time",
        description: "Estimated reading time, e.g. 4 min read.",
        validation: { isRequired: true },
      }),
      sections: fields.array(sectionSchema, {
        label: "Sections",
        description: "Ordered content sections rendered inside the article.",
        itemLabel: (props) => props.fields.heading.value || "New section",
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
      name: "Shamsgiyat",
      mark: ShamsBrandMark,
    },
  },
  collections: {
    apps: collection({
      label: "Apps & Releases",
      slugField: "id",
      path: "content/apps/*",
      format: { data: "json" },
      schema: {
        id: fields.slug({
          name: {
            label: "App ID",
            description:
              "Must match an app ID in code: watazawwadu, shams-radio, khayal, or baseera.",
            validation: { isRequired: true },
          },
          slug: {
            label: "File Slug",
            description:
              "JSON filename inside content/apps/ — lowercase letters and hyphens only.",
          },
        }),
        version: fields.text({
          label: "Current Version",
          description: "Displayed site-wide, e.g. v1.6.0.",
          validation: { isRequired: true },
        }),
        releaseDate: fields.date({
          label: "Release Date",
          description: "Formatted automatically on the site (e.g. Dec 2026).",
          defaultValue: { kind: "today" },
          validation: { isRequired: true },
        }),
        size: fields.text({
          label: "Package Size",
          description: "Shown next to downloads, e.g. 24 MB or 110 MB.",
          validation: { isRequired: true },
        }),
        downloads: fields.array(
          fields.object(
            {
              platform: fields.select({
                label: "Platform",
                description: "Target operating system for this package.",
                options: [
                  { label: "Android", value: "Android" },
                  { label: "Windows", value: "Windows" },
                  { label: "macOS", value: "macOS" },
                  { label: "Linux", value: "Linux" },
                  { label: "Web", value: "Web" },
                  { label: "CLI", value: "CLI" },
                ],
                defaultValue: "Android",
              }),
              label: fields.text({
                label: "Button Label",
                description: "Displayed on the download button, e.g. Windows Installer (.exe).",
                validation: { isRequired: true },
              }),
              filename: fields.text({
                label: "Filename",
                description: "Exact release filename, e.g. Khayal-3.0.0-win-x64.exe.",
                validation: { isRequired: true },
              }),
              url: fields.text({
                label: "Download URL",
                description: "Only https://, http://, or safe local paths are allowed.",
                validation: { isRequired: true },
              }),
              sha256: fields.text({
                label: "SHA-256 Checksum (Optional)",
                description: "64 hex characters (0-9, a-f). Powers /verify automatically.",
                validation: {
                  pattern: {
                    regex: /^([a-fA-F0-9]{64})?$/,
                    message: "SHA-256 must be exactly 64 hex characters or left empty.",
                  },
                },
              }),
            },
            { label: "Download Package" }
          ),
          {
            label: "Downloads & Checksums",
            description: "Each package syncs automatically to the app page and /verify.",
            itemLabel: (props) =>
              `${props.fields.platform.value} — ${props.fields.filename.value || "New package"}`,
          }
        ),
        changelog: fields.array(
          fields.object(
            {
              version: fields.text({
                label: "Version",
                description: "Release version tag, e.g. v1.6.0.",
                validation: { isRequired: true },
              }),
              date: fields.date({
                label: "Release Date",
                description: "Entries are sorted newest-first automatically by this date.",
                defaultValue: { kind: "today" },
                validation: { isRequired: true },
              }),
              notesAr: fields.text({
                label: "Release Notes (Arabic)",
                description: "Displayed on /ar/apps/... and /ar/changelog.",
                multiline: true,
                validation: { isRequired: true },
              }),
              notesEn: fields.text({
                label: "Release Notes (English)",
                description: "Displayed on /en/apps/..., /en/changelog, and /feed.xml.",
                multiline: true,
                validation: { isRequired: true },
              }),
            },
            { label: "Changelog Entry" }
          ),
          {
            label: "Changelog",
            description: "One unified entry powers both Arabic and English timelines.",
            itemLabel: (props) =>
              `${props.fields.version.value || "Version"} — ${props.fields.date.value || ""}`,
          }
        ),
      },
    }),
    notes: collection({
      label: "Studio Notes",
      slugField: "slug",
      path: "content/notes/*",
      format: { data: "json" },
      schema: {
        slug: fields.slug({
          name: {
            label: "Reference Name",
            description: "Internal name used to auto-generate the URL slug (e.g. offline-first).",
            validation: { isRequired: true },
          },
          slug: {
            label: "URL Slug",
            description:
              "Appears in /notes/<slug> and content/notes/<slug>.json — lowercase and hyphens only.",
          },
        }),
        index: fields.text({
          label: "Order Index",
          description: "Display order number, e.g. 01, 02, or 04.",
          defaultValue: "04",
          validation: { isRequired: true },
        }),
        category: fields.select({
          label: "Primary Category",
          description: "Used for filtering on the Studio Notes index page.",
          options: [
            { label: "Privacy", value: "privacy" },
            { label: "Design", value: "design" },
            { label: "Engineering", value: "engineering" },
          ],
          defaultValue: "engineering",
        }),
        publishedAt: fields.date({
          label: "Publish Date",
          description: "Used for sorting, sitemap, and RSS feed timestamps.",
          defaultValue: { kind: "today" },
          validation: { isRequired: true },
        }),
        draft: fields.checkbox({
          label: "Draft",
          description: "When enabled, saves the note without publishing it to visitors.",
          defaultValue: false,
        }),
        featured: fields.checkbox({
          label: "Featured",
          description: "When enabled, pins the note to the hero card at the top of /notes.",
          defaultValue: false,
        }),
        ar: localizedNoteSchema(
          "Arabic Version",
          "Title, excerpt, and sections displayed on /ar/notes."
        ),
        en: localizedNoteSchema(
          "English Version",
          "Title, excerpt, and sections displayed on /en/notes."
        ),
      },
    }),
  },
});
