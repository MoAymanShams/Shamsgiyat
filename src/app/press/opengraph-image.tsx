import { OG_CONTENT_TYPE, OG_SIZE, renderEditorialOgImage } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function OpenGraphImage() {
  return renderEditorialOgImage({
    eyebrow: "SHAMSGIYAT · 10",
    badge: "PRESS KIT",
    title: "Brand Assets, Media & Editorial Kit",
    subtitle:
      "Official logos, color tokens, studio facts, and downloadable press resources for journalists and reviewers.",
    footerLeft: "Logos · Palette · Studio Fact Sheet",
    footerRight: "shamsstudio.dev/press",
  });
}
