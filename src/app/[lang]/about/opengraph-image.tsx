import { OG_CONTENT_TYPE, OG_SIZE, renderEditorialOgImage } from "@/lib/og";
import { SITE_DOMAIN } from "@/lib/site";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function OpenGraphImage() {
  return renderEditorialOgImage({
    eyebrow: "SHAMSGIYAT · 09",
    badge: "ABOUT THE STUDIO",
    title: "Independent Software with Warmth & Precision",
    subtitle:
      "Born in Cairo for a worldwide audience, crafting focused native apps that respect your time, privacy, and visual calm.",
    footerLeft: "Architecture · Craft · Roadmap",
    footerRight: `${SITE_DOMAIN}/about`,
  });
}
