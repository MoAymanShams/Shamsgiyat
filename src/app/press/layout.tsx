import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Press Kit & Brand Assets",
  description:
    "Download official Shamsgiyat SVG/PNG emblems, color palette hex codes, and typography specs.",
};

export default function PressLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
