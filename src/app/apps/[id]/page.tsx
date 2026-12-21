import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SHAMS_APPS } from "@/data/apps";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { AppPageClient } from "@/components/AppPageClient";

export function generateStaticParams() {
  return SHAMS_APPS.map((app) => ({ id: app.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/apps/[id]">): Promise<Metadata> {
  const { id } = await params;
  const app = SHAMS_APPS.find((item) => item.id === id);

  if (!app) {
    return { title: "Application Not Found" };
  }

  return {
    title: app.name,
    description: `${app.tagline} ${app.description}`,
  };
}

async function AppDetailLoader({
  params,
}: {
  params: Promise<{ id: string }>;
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
}: PageProps<"/apps/[id]">) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-page" />}>
      <AppDetailLoader params={params} />
    </Suspense>
  );
}
