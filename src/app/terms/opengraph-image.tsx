import { OG_CONTENT_TYPE, OG_SIZE, renderEditorialOgImage } from "@/lib/og";
import { SITE_DOMAIN } from "@/lib/site";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function OpenGraphImage() {
  return renderEditorialOgImage({
    eyebrow: "SHAMSGIYAT · 05",
    badge: "TERMS OF USE",
    title: "Clear, Fair Licensing & Terms",
    subtitle:
      "Straightforward terms governing direct downloads, usage rights, and software distribution from Shamsgiyat.",
    footerLeft: "Direct Distribution Terms",
    footerRight: `${SITE_DOMAIN}/terms`,
  });
}
