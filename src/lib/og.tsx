import { ImageResponse } from "next/og";

export const OG_SIZE = {
  width: 1200,
  height: 630,
};

export const OG_CONTENT_TYPE = "image/png";

interface EditorialOgOptions {
  eyebrow: string;
  badge: string;
  title: string;
  subtitle: string;
  footerLeft: string;
  footerRight: string;
  palette?: {
    bg: string;
    ink: string;
    accent: string;
    muted: string;
  };
}

const DEFAULT_PALETTE = {
  bg: "#FAF0DC",
  ink: "#2E130B",
  accent: "#DC6B41",
  muted: "#7A4C3C",
};

/** Renders a consistent 1200x630 editorial OpenGraph card for Shamsgiyat routes. */
export function renderEditorialOgImage({
  eyebrow,
  badge,
  title,
  subtitle,
  footerLeft,
  footerRight,
  palette = DEFAULT_PALETTE,
}: EditorialOgOptions) {
  const { bg, ink, accent, muted } = palette;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          backgroundColor: bg,
          color: ink,
          position: "relative",
        }}
      >
        {/* Top editorial bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 22,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: accent,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 24,
                height: 24,
                borderRadius: 999,
                backgroundColor: accent,
              }}
            />
            <span>{eyebrow}</span>
          </div>
          <span>{badge}</span>
        </div>

        {/* Center headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div
            style={{
              fontSize: 74,
              fontWeight: 700,
              lineHeight: 1.04,
              maxWidth: "92%",
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: 30,
              lineHeight: 1.35,
              color: muted,
              maxWidth: "86%",
            }}
          >
            {subtitle}
          </div>
        </div>

        {/* Footer rule */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: `2px solid ${accent}`,
            paddingTop: 24,
            fontSize: 20,
            letterSpacing: "0.08em",
            color: muted,
          }}
        >
          <span>{footerLeft}</span>
          <span style={{ color: accent }}>{footerRight}</span>
        </div>
      </div>
    ),
    { ...OG_SIZE }
  );
}
