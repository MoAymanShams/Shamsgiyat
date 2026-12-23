import { OG_CONTENT_TYPE, OG_SIZE, renderEditorialOgImage } from "@/lib/og";
import { SITE_DOMAIN } from "@/lib/site";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function OpenGraphImage() {
  return renderEditorialOgImage({
    eyebrow: "SHAMSGIYAT · CAIRO",
    badge: "04 NATIVE APPS",
    title: "Editorial Software & Digital Instruments",
    subtitle:
      "Precision desktop and mobile applications crafted with architectural clarity, local speed, and zero telemetry.",
    footerLeft: "Watazawwadu · Shams Radio · Khayal · Baseera",
    footerRight: SITE_DOMAIN,
  });
}
