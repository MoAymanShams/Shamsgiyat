import { OG_CONTENT_TYPE, OG_SIZE, renderEditorialOgImage } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function OpenGraphImage() {
  return renderEditorialOgImage({
    eyebrow: "SHAMSGIYAT · 04",
    badge: "PRIVACY POLICY",
    title: "Zero Telemetry, Local-First Privacy",
    subtitle:
      "Your documents, audio, and personal preferences stay on your device. No tracking SDKs or hidden analytics.",
    footerLeft: "Zero Analytics · Local Storage",
    footerRight: "shamsstudio.dev/privacy",
  });
}
