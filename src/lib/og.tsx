import { ImageResponse } from "next/og";
import type { MotifVariant } from "@/data/apps";

export const OG_SIZE = {
  width: 1200,
  height: 630,
};

export const OG_CONTENT_TYPE = "image/png";

export type OgTheme = "daylight" | "dusk";

interface EditorialOgOptions {
  eyebrow: string;
  badge: string;
  title: string;
  subtitle: string;
  footerLeft: string;
  footerRight: string;
  theme?: OgTheme;
  motif?: MotifVariant;
  chips?: string[];
  palette?: {
    bg: string;
    surface?: string;
    ink: string;
    accent: string;
    muted: string;
    border?: string;
    isDark?: boolean;
  };
}

const THEME_PALETTES: Record<
  OgTheme,
  {
    bg: string;
    bgGlow: string;
    surface: string;
    ink: string;
    accent: string;
    muted: string;
    border: string;
    isDark: boolean;
  }
> = {
  daylight: {
    bg: "#FAF0DC",
    bgGlow: "rgba(220, 107, 65, 0.22)",
    surface: "rgba(255, 250, 240, 0.72)",
    ink: "#2E130B",
    accent: "#DC6B41",
    muted: "#7A4C3C",
    border: "rgba(110, 46, 29, 0.16)",
    isDark: false,
  },
  dusk: {
    bg: "#2E130B",
    bgGlow: "rgba(220, 107, 65, 0.32)",
    surface: "rgba(29, 12, 7, 0.62)",
    ink: "#FAF0DC",
    accent: "#DC6B41",
    muted: "#D9B69E",
    border: "rgba(244, 199, 161, 0.22)",
    isDark: true,
  },
};

function BrandMark() {
  return (
    <svg width="34" height="34" viewBox="0 0 64 64" fill="none">
      <rect width="64" height="64" rx="16" fill="#FAF0DC" />
      <rect x="4" y="34" width="56" height="26" rx="8" fill="#6E2E1D" />
      <path
        d="M14 34C14 24.0589 22.0589 16 32 16C41.9411 16 50 24.0589 50 34H14Z"
        fill="#DC6B41"
      />
      <rect x="16" y="37" width="32" height="2.5" fill="#FAF0DC" />
      <rect x="19" y="42" width="26" height="2.2" fill="#FAF0DC" opacity="0.85" />
      <rect x="23" y="47" width="18" height="2" fill="#FAF0DC" opacity="0.7" />
    </svg>
  );
}

/** Exact Shamsgiyat Footer sunset sun + horizontal stripes + sweeping wave silhouette. */
function FooterSunsetBackdrop({
  bg,
  accent,
  isDark,
}: {
  bg: string;
  accent: string;
  isDark: boolean;
}) {
  const ringStroke = isDark ? "#F4C7A1" : accent;
  const sunTop = isDark ? "#F4C7A1" : "#F4C7A1";
  const sunMid = accent;
  const sunBottom = isDark ? "#6E2E1D" : bg;
  const waveFill = isDark ? "#1D0C07" : accent;
  const waveOpacity = isDark ? "0.78" : "0.14";
  const sunOpacity = isDark ? "0.86" : "0.42";

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      <svg
        width="1040"
        height="340"
        viewBox="0 0 1200 420"
        fill="none"
        style={{ opacity: sunOpacity, marginBottom: "-56px" }}
      >
        <defs>
          <linearGradient
            id="ogFooterSunGrad"
            x1="600"
            y1="40"
            x2="600"
            y2="370"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor={sunTop} stopOpacity="0.9" />
            <stop offset="55%" stopColor={sunMid} stopOpacity="0.68" />
            <stop offset="100%" stopColor={sunBottom} stopOpacity="0.08" />
          </linearGradient>
        </defs>
        <circle
          cx="600"
          cy="240"
          r="220"
          stroke={ringStroke}
          strokeWidth="1.2"
          strokeOpacity={isDark ? "0.24" : "0.32"}
        />
        <circle cx="600" cy="240" r="165" fill="url(#ogFooterSunGrad)" />
        {[252, 266, 280, 294, 308, 322, 336, 350, 364].map((y, idx) => (
          <rect
            key={y}
            x="415"
            y={y}
            width="370"
            height={4 + idx * 0.55}
            fill={bg}
          />
        ))}
      </svg>

      <svg
        width="1200"
        height="112"
        viewBox="0 0 1440 140"
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          d="M0 78C260 20 520 112 780 62C1040 12 1260 66 1440 34V140H0V78Z"
          fill={waveFill}
          fillOpacity={waveOpacity}
        />
      </svg>
    </div>
  );
}

function OgMotifArtwork({ variant }: { variant: MotifVariant }) {
  if (variant === "horizon-stripes") {
    return (
      <svg width="248" height="248" viewBox="0 0 240 240" fill="none">
        <rect width="240" height="240" rx="34" fill="#DC6B41" />
        <rect y="118" width="240" height="122" fill="#6E2E1D" />
        <path
          d="M44 118C44 76.0264 78.0264 42 120 42C161.974 42 196 76.0264 196 118H44Z"
          fill="#FAF0DC"
        />
        <rect x="44" y="126" width="152" height="3.6" fill="#FAF0DC" opacity="0.92" />
        <rect x="46" y="135" width="148" height="3.4" fill="#FAF0DC" opacity="0.84" />
        <rect x="51" y="144" width="138" height="3.2" fill="#FAF0DC" opacity="0.76" />
        <rect x="59" y="153" width="122" height="3.0" fill="#FAF0DC" opacity="0.68" />
        <rect x="70" y="162" width="100" height="2.8" fill="#FAF0DC" opacity="0.58" />
        <rect x="86" y="171" width="68" height="2.6" fill="#FAF0DC" opacity="0.48" />
      </svg>
    );
  }

  if (variant === "concentric-arcs") {
    return (
      <svg width="248" height="248" viewBox="0 0 240 240" fill="none">
        <rect width="240" height="240" rx="34" fill="#F4C7A1" />
        <circle cx="120" cy="110" r="68" fill="#DC6B41" />
        <circle cx="120" cy="110" r="84" stroke="#FAF0DC" strokeWidth="1.6" opacity="0.85" />
        <circle cx="120" cy="110" r="102" stroke="#FAF0DC" strokeWidth="1.2" opacity="0.65" />
        <circle cx="120" cy="110" r="120" stroke="#6E2E1D" strokeWidth="1" opacity="0.35" />
        <path d="M0 240L88 158L152 212L240 164V240H0Z" fill="#FAF0DC" />
        <path d="M88 158L128 240H0L88 158Z" fill="#6E2E1D" opacity="0.82" />
      </svg>
    );
  }

  if (variant === "pyramid-mirror") {
    return (
      <svg width="248" height="248" viewBox="0 0 240 240" fill="none">
        <rect width="240" height="240" rx="34" fill="#6E2E1D" />
        <rect y="148" width="240" height="92" fill="#DC6B41" />
        <polygon points="120,98 164,148 76,148" fill="#FAF0DC" />
        <polygon points="120,98 164,148 120,148" fill="#F4C7A1" />
        <polygon points="120,198 164,148 76,148" fill="#6E2E1D" opacity="0.72" />
        <line x1="0" y1="148" x2="240" y2="148" stroke="#FAF0DC" strokeWidth="1.4" opacity="0.55" />
      </svg>
    );
  }

  return (
    <svg width="248" height="248" viewBox="0 0 240 240" fill="none">
      <rect width="240" height="240" rx="34" fill="#FAF0DC" />
      <circle cx="136" cy="118" r="76" fill="#F4C7A1" />
      <circle cx="146" cy="130" r="46" fill="#FAF0DC" />
      <path
        d="M0 198C62 198 96 150 162 140C198 135 224 142 240 150V240H0V198Z"
        fill="#DC6B41"
      />
      <path
        d="M0 194C64 192 104 140 176 132C206 129 226 134 240 142"
        stroke="#6E2E1D"
        strokeWidth="1.6"
      />
    </svg>
  );
}

/** Renders a refined 1200x630 editorial OpenGraph card for Shamsgiyat routes. */
export function renderEditorialOgImage({
  eyebrow,
  badge,
  title,
  subtitle,
  footerLeft,
  footerRight,
  theme = "daylight",
  motif,
  chips,
  palette,
}: EditorialOgOptions) {
  const base = THEME_PALETTES[theme];
  const bg = palette?.bg ?? base.bg;
  const surface = palette?.surface ?? base.surface;
  const ink = palette?.ink ?? base.ink;
  const accent = palette?.accent ?? base.accent;
  const muted = palette?.muted ?? base.muted;
  const border = palette?.border ?? base.border;
  const isDark = palette?.isDark ?? base.isDark;
  const titleSize = title.length > 52 ? 52 : title.length > 36 ? 62 : 74;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          backgroundColor: bg,
          color: ink,
          padding: "36px",
          overflow: "hidden",
        }}
      >
        {/* Exact Footer sunset backdrop on non-motif studio cards */}
        {!motif && (
          <FooterSunsetBackdrop bg={bg} accent={accent} isDark={isDark} />
        )}

        {/* Inner editorial frame */}
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "44px 48px",
            borderRadius: "24px",
            border: `1.5px solid ${border}`,
            backgroundColor: motif ? "transparent" : surface,
            position: "relative",
          }}
        >
          {/* Top bar */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
              <BrandMark />
              <span
                style={{
                  fontSize: 20,
                  fontWeight: 700,
                  letterSpacing: "0.2em",
                  textTransform: "uppercase",
                  color: accent,
                }}
              >
                {eyebrow}
              </span>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                padding: "8px 18px",
                borderRadius: "9999px",
                border: `1.2px solid ${border}`,
                backgroundColor: isDark
                  ? "rgba(255,255,255,0.06)"
                  : "rgba(255,255,255,0.65)",
                fontSize: 16,
                fontWeight: 600,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                color: muted,
              }}
            >
              {badge}
            </div>
          </div>

          {/* Middle content row */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "40px",
              width: "100%",
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "18px",
                maxWidth: motif ? "700px" : "920px",
              }}
            >
              <div
                style={{
                  fontSize: titleSize,
                  fontWeight: 700,
                  lineHeight: 1.06,
                  letterSpacing: "-0.025em",
                }}
              >
                {title}
              </div>
              <div
                style={{
                  fontSize: 26,
                  lineHeight: 1.38,
                  color: muted,
                  maxWidth: motif ? "660px" : "800px",
                }}
              >
                {subtitle}
              </div>

              {chips && chips.length > 0 && (
                <div style={{ display: "flex", gap: "12px", marginTop: "6px" }}>
                  {chips.map((chip) => (
                    <div
                      key={chip}
                      style={{
                        display: "flex",
                        padding: "7px 16px",
                        borderRadius: "9999px",
                        border: `1px solid ${border}`,
                        backgroundColor: surface,
                        fontSize: 16,
                        fontWeight: 600,
                        color: ink,
                      }}
                    >
                      {chip}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {motif && (
              <div
                style={{
                  display: "flex",
                  padding: "14px",
                  borderRadius: "42px",
                  border: `1.5px solid ${border}`,
                  backgroundColor: surface,
                  flexShrink: 0,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    width: "248px",
                    height: "248px",
                    borderRadius: "28px",
                    overflow: "hidden",
                  }}
                >
                  <OgMotifArtwork variant={motif} />
                </div>
              </div>
            )}
          </div>

          {/* Bottom rule */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
              borderTop: `1.5px solid ${accent}`,
              paddingTop: "20px",
              fontSize: 18,
              letterSpacing: "0.06em",
              color: muted,
            }}
          >
            <span>{footerLeft}</span>
            <span style={{ color: accent, fontWeight: 700 }}>{footerRight}</span>
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE }
  );
}
