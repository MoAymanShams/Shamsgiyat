import { STUDIO_NOTES } from "@/data/notes";
import { OG_CONTENT_TYPE, OG_SIZE, renderEditorialOgImage } from "@/lib/og";
import { SITE_DOMAIN } from "@/lib/site";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const note =
    STUDIO_NOTES.find((item) => item.slug === slug) ?? STUDIO_NOTES[0];

  return renderEditorialOgImage({
    eyebrow: `SHAMSGIYAT · NOTE ${note.index}`,
    badge: note.en.categoryLabel,
    title: note.en.title,
    subtitle: note.en.excerpt,
    footerLeft: `${note.publishedAt} · ${note.en.readTime}`,
    footerRight: `${SITE_DOMAIN}/notes/${note.slug}`,
    theme: note.category === "engineering" ? "dusk" : "daylight",
  });
}
