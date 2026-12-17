import { ImageResponse } from "next/og";
import { SHAMS_APPS } from "@/data/apps";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const app = SHAMS_APPS.find((item) => item.id === id) ?? SHAMS_APPS[0];
  const { bg, ink, accent, muted } = app.identity.palette;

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
        }}
      >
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
          <span>SHAMSGIYAT · {app.index}</span>
          <span>
            {app.category} · {app.version}
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 82, fontWeight: 700, lineHeight: 1.02 }}>
            {app.name}
          </div>
          <div style={{ fontSize: 32, color: muted, maxWidth: "85%" }}>
            {app.tagline}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: `2px solid ${accent}`,
            paddingTop: 24,
            fontSize: 20,
            color: muted,
          }}
        >
          <span>{app.platforms.join(" · ")}</span>
          <span style={{ color: accent }}>{app.size}</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
