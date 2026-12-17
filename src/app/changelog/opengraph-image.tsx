import { OG_CONTENT_TYPE, OG_SIZE, renderEditorialOgImage } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function OpenGraphImage() {
  return renderEditorialOgImage({
    eyebrow: "SHAMSGIYAT · 07",
    badge: "RELEASE LOG",
    title: "Unified Changelog & Version History",
    subtitle:
      "A chronological record of updates, refinements, and new capabilities across all Shamsgiyat applications.",
    footerLeft: "Watazawwadu · Shams Radio · Khayal · Baseera",
    footerRight: "shamsstudio.dev/changelog",
  });
}
