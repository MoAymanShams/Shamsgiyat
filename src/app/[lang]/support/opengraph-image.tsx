import { OG_CONTENT_TYPE, OG_SIZE, renderEditorialOgImage } from "@/lib/og";
import { SITE_DOMAIN } from "@/lib/site";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function OpenGraphImage() {
  return renderEditorialOgImage({
    eyebrow: "SHAMSGIYAT · 06",
    badge: "SUPPORT & FEEDBACK",
    title: "Direct Support & Feature Requests",
    subtitle:
      "Report bugs, suggest features, or reach the Shamsgiyat engineering team directly without ticket queues.",
    footerLeft: "hello@shamsstudio.dev",
    footerRight: `${SITE_DOMAIN}/support`,
  });
}
