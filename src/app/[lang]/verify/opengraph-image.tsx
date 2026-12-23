import { OG_CONTENT_TYPE, OG_SIZE, renderEditorialOgImage } from "@/lib/og";
import { SITE_DOMAIN } from "@/lib/site";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function OpenGraphImage() {
  return renderEditorialOgImage({
    eyebrow: "SHAMSGIYAT · 08",
    badge: "SHA-256 VERIFICATION",
    title: "Cryptographic Release Verification",
    subtitle:
      "Verify installer integrity locally in your browser using SHA-256 checksums before running any release.",
    footerLeft: "Zero-Upload Client Checksum",
    footerRight: `${SITE_DOMAIN}/verify`,
    theme: "dusk",
  });
}
