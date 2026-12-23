import { OG_CONTENT_TYPE, OG_SIZE, renderEditorialOgImage } from "@/lib/og";
import { SITE_DOMAIN } from "@/lib/site";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function OpenGraphImage() {
  return renderEditorialOgImage({
    eyebrow: "SHAMSGIYAT · NOTES",
    badge: "STUDIO JOURNAL",
    title: "Engineering Notes & Design Essays",
    subtitle:
      "Dispatches on offline-first architecture, Arabic typography, performance craft, and calm digital tools.",
    footerLeft: "Bilingual Journal · Arabic & English",
    footerRight: `${SITE_DOMAIN}/notes`,
    theme: "daylight",
  });
}
