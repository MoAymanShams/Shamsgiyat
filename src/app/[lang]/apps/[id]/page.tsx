import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocalizedApp, SHAMS_APPS } from "@/data/apps";
import { buildAlternates, isLocale } from "@/lib/i18n-routing";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { AppPageClient } from "@/components/AppPageClient";

export function generateStaticParams() {
  return SHAMS_APPS.map((app) => ({ id: app.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/apps/[id]">): Promise<Metadata> {
  const { lang: rawLang, id } = await params;
  const lang = isLocale(rawLang) ? rawLang : "en";
  const app = SHAMS_APPS.find((item) => item.id === id);

  if (!app) {
    return { title: lang === "ar" ? "التطبيق غير موجود" : "Application Not Found" };
  }

  const localized = getLocalizedApp(app, lang);
  return {
    title: localized.name,
    description: `${localized.tagline} ${localized.description}`,
    alternates: buildAlternates(`/apps/${app.id}`, lang),
  };
}

async function AppDetailLoader({
  params,
}: {
  params: Promise<{ lang: string; id: string }>;
}) {
  const { id } = await params;
  const app = SHAMS_APPS.find((item) => item.id === id);

  if (!app) {
    notFound();
  }

  const firstExternalDownload = app.downloads.find((d) =>
    /^https?:\/\//i.test(d.url)
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: app.name,
    alternateName: app.ar.name,
    description: `${app.tagline} ${app.description}`,
    applicationCategory: app.category,
    operatingSystem: app.platforms.join(", "),
    softwareVersion: app.version,
    datePublished: app.releaseDate,
    fileSize: app.size,
    inLanguage: ["ar", "en"],
    isAccessibleForFree: true,
    url: `${SITE_URL}/apps/${app.id}`,
    releaseNotes: `${SITE_URL}/changelog?app=${app.id}`,
    ...(firstExternalDownload ? { downloadUrl: firstExternalDownload.url } : {}),
    author: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <AppPageClient app={app} />
    </>
  );
}

export default function AppDetailPage({
  params,
}: PageProps<"/[lang]/apps/[id]">) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-page" />}>
      <AppDetailLoader params={params} />
    </Suspense>
  );
}
