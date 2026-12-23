import type { Metadata } from "next";
import { SUPPORT_FAQS } from "@/data/support-faqs";
import { buildAlternates, isLocale } from "@/lib/i18n-routing";
import { SITE_URL } from "@/lib/site";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang: rawLang } = await params;
  const lang = isLocale(rawLang) ? rawLang : "en";
  return {
    title: "Support & Feedback",
    description:
      "Contact Shamsgiyat technical support, submit feature suggestions, and search application FAQs.",
    alternates: buildAlternates("/support", lang),
  };
}

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  inLanguage: "ar",
  url: `${SITE_URL}/support`,
  mainEntity: SUPPORT_FAQS.ar.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.a,
    },
  })),
};

export default function SupportLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      {children}
    </>
  );
}
