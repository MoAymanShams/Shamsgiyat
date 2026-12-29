import type { Metadata } from "next";
import localFont from "next/font/local";
import "./keystatic.css";

const thmanyahSans = localFont({
  variable: "--font-thmanyah-sans",
  preload: false,
  src: [
    { path: "../../fonts/thmanyah/thmanyahsans-Regular.woff2", weight: "400", style: "normal" },
    { path: "../../fonts/thmanyah/thmanyahsans-Medium.woff2", weight: "500", style: "normal" },
    { path: "../../fonts/thmanyah/thmanyahsans-Bold.woff2", weight: "700", style: "normal" },
  ],
});

export const metadata: Metadata = {
  title: "Shamsgiyat · Studio CMS",
  robots: {
    index: false,
    follow: false,
  },
};

export default function KeystaticLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={thmanyahSans.variable}>
      <body>{children}</body>
    </html>
  );
}
