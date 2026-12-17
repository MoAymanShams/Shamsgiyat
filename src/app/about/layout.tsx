import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Shamsgiyat — Cairo · Worldwide",
  description:
    "Learn about Shamsgiyat's independent software philosophy, engineering craft, and public roadmap.",
};

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
