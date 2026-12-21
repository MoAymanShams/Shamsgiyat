import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Studio Notes",
  description:
    "Short engineering and design essays from Shamsgiyat on offline-first software, solar interfaces, and bilingual Arabic typography.",
};

export default function NotesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
