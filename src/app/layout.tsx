import type { Metadata } from "next";
import localFont from "next/font/local";
import {
  Cormorant_Garamond,
  Plus_Jakarta_Sans,
  Space_Grotesk,
  Space_Mono,
  Syne,
} from "next/font/google";
import "./globals.css";
import { SmoothScroll } from "@/components/SmoothScroll";
import { ThemeProvider } from "@/components/ThemeProvider";
import { LanguageProvider } from "@/components/LanguageProvider";
import { PerformanceProvider } from "@/components/PerformanceProvider";
import { EditorialCursor } from "@/components/EditorialCursor";
import { SunPreloader } from "@/components/SunPreloader";
import { LazyCommandPalette } from "@/components/LazyCommandPalette";
import { ConsoleGreeting } from "@/components/ConsoleGreeting";
import { NavigationProgressBar } from "@/components/NavigationProgressBar";
import { OfflineBanner } from "@/components/OfflineBanner";
import { LiveAnnouncer } from "@/components/LiveAnnouncer";
import { ScrollProgressBar } from "@/components/ScrollProgressBar";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { ClarityAnalytics } from "@/components/ClarityAnalytics";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

const cormorant = Cormorant_Garamond({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const thmanyahDisplay = localFont({
  variable: "--font-thmanyah-display",
  preload: false,
  src: [
    { path: "../fonts/thmanyah/thmanyahserifdisplay-Light.woff2", weight: "300", style: "normal" },
    { path: "../fonts/thmanyah/thmanyahserifdisplay-Regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/thmanyah/thmanyahserifdisplay-Medium.woff2", weight: "500", style: "normal" },
    { path: "../fonts/thmanyah/thmanyahserifdisplay-Bold.woff2", weight: "700", style: "normal" },
    { path: "../fonts/thmanyah/thmanyahserifdisplay-Black.woff2", weight: "900", style: "normal" },
  ],
});

const thmanyahSans = localFont({
  variable: "--font-thmanyah-sans",
  preload: false,
  src: [
    { path: "../fonts/thmanyah/thmanyahsans-Light.woff2", weight: "300", style: "normal" },
    { path: "../fonts/thmanyah/thmanyahsans-Regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/thmanyah/thmanyahsans-Medium.woff2", weight: "500", style: "normal" },
    { path: "../fonts/thmanyah/thmanyahsans-Bold.woff2", weight: "700", style: "normal" },
    { path: "../fonts/thmanyah/thmanyahsans-Black.woff2", weight: "900", style: "normal" },
  ],
});

const thmanyahText = localFont({
  variable: "--font-thmanyah-text",
  preload: false,
  src: [
    { path: "../fonts/thmanyah/thmanyahseriftext-Light.woff2", weight: "300", style: "normal" },
    { path: "../fonts/thmanyah/thmanyahseriftext-Regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/thmanyah/thmanyahseriftext-Medium.woff2", weight: "500", style: "normal" },
    { path: "../fonts/thmanyah/thmanyahseriftext-Bold.woff2", weight: "700", style: "normal" },
    { path: "../fonts/thmanyah/thmanyahseriftext-Black.woff2", weight: "900", style: "normal" },
  ],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const spaceMono = Space_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-grotesk",
  preload: false,
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const syne = Syne({
  variable: "--font-display-bold",
  preload: false,
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Shamsgiyat — Editorial Software & Digital Instruments",
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "Shamsgiyat",
    "Watazawwadu",
    "Shams Radio",
    "Khayal",
    "Baseera",
    "Editorial Software",
    "Native Desktop Apps",
    "Android Apps",
    "Cairo Software Studio",
  ],
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: "Shamsgiyat — Editorial Software & Digital Instruments",
    description: SITE_DESCRIPTION,
    url: "/",
    locale: "en_US",
    alternateLocale: ["ar_EG"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Shamsgiyat — Editorial Software & Digital Instruments",
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    types: {
      "application/rss+xml": `${SITE_URL}/feed.xml`,
    },
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE_NAME,
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  logo: `${SITE_URL}/icon.svg`,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      dir="ltr"
      data-theme="daylight"
      suppressHydrationWarning
      className={`${cormorant.variable} ${thmanyahDisplay.variable} ${thmanyahSans.variable} ${thmanyahText.variable} ${jakarta.variable} ${spaceMono.variable} ${spaceGrotesk.variable} ${syne.variable} h-full antialiased`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            // First-visit adaptation (runs before paint to avoid flashes):
            // language from navigator.language, theme from prefers-color-scheme,
            // performance mode from reduced-motion / data-saver / network / memory / pointer.
            // Stored manual choices in localStorage always win.
            __html: `(function(){try{var d=document.documentElement,mm=function(q){return !!(window.matchMedia&&window.matchMedia(q).matches)};var l=localStorage.getItem('shams-lang');if(l!=='ar'&&l!=='en'){var nl=(navigator.language||'').toLowerCase();l=nl.indexOf('ar')===0?'ar':'en';}d.lang=l;d.dir=l==='ar'?'rtl':'ltr';var t=localStorage.getItem('shams-theme');if(t!=='dusk'&&t!=='daylight'){t=mm('(prefers-color-scheme: dark)')?'dusk':'daylight';}d.setAttribute('data-theme',t);var p=localStorage.getItem('shams-perf');if(p!=='full'&&p!=='balanced'&&p!=='minimal'){var n=navigator,c=n.connection||{},et=c.effectiveType||'',dm=n.deviceMemory||8,hc=n.hardwareConcurrency||8;if(mm('(prefers-reduced-motion: reduce)')||c.saveData||et==='slow-2g'||et==='2g'){p='minimal';}else if(dm<=4||hc<=4||et==='3g'||mm('(pointer: coarse)')){p='balanced';}else{p='full';}d.setAttribute('data-perf-auto','1');}d.setAttribute('data-perf',p);}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-full bg-page text-ink font-sans selection:bg-terracotta selection:text-cream overflow-x-hidden">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:start-4 focus:z-[90] focus:rounded-full focus:bg-terracotta focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:text-cream"
        >
          Skip to main content
        </a>

        {/* Subtle tactile paper grain overlay */}
        <div
          aria-hidden="true"
          className="perf-grain pointer-events-none fixed inset-0 z-50 opacity-[0.038] mix-blend-multiply"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          }}
        />
        <ThemeProvider>
          <LanguageProvider>
            <PerformanceProvider>
              <SunPreloader />
              <NavigationProgressBar />
              <ScrollProgressBar />
              <EditorialCursor />
              <LazyCommandPalette />
              <ConsoleGreeting />
              <OfflineBanner />
              <LiveAnnouncer />
              <SmoothScroll>{children}</SmoothScroll>
            </PerformanceProvider>
          </LanguageProvider>
        </ThemeProvider>
        <Analytics />
        <SpeedInsights />
        <ClarityAnalytics />
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
