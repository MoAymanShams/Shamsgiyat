import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SHAMS_APPS } from "@/data/apps";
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

  return <AppPageClient app={app} />;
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
