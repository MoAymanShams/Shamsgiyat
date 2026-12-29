import { getAllApps } from "@/lib/apps-loader";
import { OG_CONTENT_TYPE, OG_SIZE, renderEditorialOgImage } from "@/lib/og";
import { SITE_DOMAIN } from "@/lib/site";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const apps = getAllApps();
  const app = apps.find((item) => item.id === id) ?? apps[0];
  const p = app.identity.palette;

  return renderEditorialOgImage({
    eyebrow: `SHAMSGIYAT · ${app.index}`,
    badge: `${app.category} · ${app.version}`,
    title: app.name,
    subtitle: app.tagline,
    footerLeft: `${app.platforms.join(" · ")} · ${app.size}`,
    footerRight: `${SITE_DOMAIN}/apps/${app.id}`,
    motif: app.motif,
    chips: [...app.platforms, app.version, app.size],
    palette: {
      bg: p.bg,
      surface: p.surface,
      ink: p.ink,
      accent: p.accent,
      muted: p.muted,
      border: p.border,
      isDark: p.isDark,
    },
  });
}
