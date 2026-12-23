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

const APP_SCREENSHOTS: Record<string, string[]> = {
  watazawwadu: [
    "/apps/watazawwadu/screen-05.jpeg",
    "/apps/watazawwadu/screen-01.jpeg",
    "/apps/watazawwadu/screen-07.jpeg",
  ],
  khayal: [
    "/apps/khayal/screen-02.jpg",
    "/apps/khayal/screen-01.jpg",
    "/apps/khayal/screen-12.jpg",
  ],
};

async function AppDetailLoader({
  params,
}: {
  params: Promise<{ lang: string; id: string }>;
}) {
  const { lang: rawLang, id } = await params;
  const lang = isLocale(rawLang) ? rawLang : "en";
  const isAr = lang === "ar";
  const app = SHAMS_APPS.find((item) => item.id === id);

  if (!app) {
    notFound();
  }

  const localized = getLocalizedApp(app, lang);
  const firstExternalDownload = app.downloads.find((d) =>
    /^https?:\/\//i.test(d.url)
  );
  const screenshots = (APP_SCREENSHOTS[app.id] ?? []).map(
    (src) => `${SITE_URL}${src}`
  );
  const pageUrl = `${SITE_URL}/${lang}/apps/${app.id}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: localized.name,
    alternateName: isAr ? app.name : app.ar.name,
    description: `${localized.tagline} ${localized.description}`,
    applicationCategory: app.category,
    operatingSystem: app.platforms.join(", "),
    softwareVersion: app.version,
    datePublished: app.releaseDate,
    fileSize: app.size,
    inLanguage: lang,
    isAccessibleForFree: true,
    url: pageUrl,
    releaseNotes: `${SITE_URL}/${lang}/changelog?app=${app.id}`,
    ...(firstExternalDownload ? { downloadUrl: firstExternalDownload.url } : {}),
    ...(screenshots.length > 0 ? { screenshot: screenshots } : {}),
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

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: isAr ? "الرئيسية" : "Home",
        item: `${SITE_URL}/${lang}`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: isAr ? "التطبيقات" : "Apps",
        item: `${SITE_URL}/${lang}#apps`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: localized.name,
        item: pageUrl,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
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
