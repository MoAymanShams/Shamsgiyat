import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shamsgiyat Notes Editor",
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
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
